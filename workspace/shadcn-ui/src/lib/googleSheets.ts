import { Participant } from '@/types';

// Service Account認証用の型定義
interface ServiceAccountCredentials {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
}

let accessToken: string | null = null;
let tokenExpiry: number = 0;

// Service AccountのJSONキーからアクセストークンを取得
export const getAccessTokenFromServiceAccount = async (
  credentials: ServiceAccountCredentials
): Promise<string> => {
  // トークンがまだ有効な場合は再利用
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const jwtHeader = {
    alg: 'RS256',
    typ: 'JWT',
  };

  const now = Math.floor(Date.now() / 1000);
  const jwtClaimSet = {
    iss: credentials.client_email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  };

  // JWTを作成
  const base64UrlEncode = (str: string): string => {
    return btoa(str)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  };

  const headerEncoded = base64UrlEncode(JSON.stringify(jwtHeader));
  const claimSetEncoded = base64UrlEncode(JSON.stringify(jwtClaimSet));
  const signatureInput = `${headerEncoded}.${claimSetEncoded}`;

  // 秘密鍵で署名
  const privateKey = credentials.private_key;
  const signature = await signJWT(signatureInput, privateKey);
  const jwt = `${signatureInput}.${signature}`;

  // アクセストークンを取得
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Token request failed:', errorText);
    throw new Error('Failed to get access token');
  }

  const data = await response.json();
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000; // 60秒前に期限切れとみなす

  return accessToken;
};

// JWTに署名する関数
const signJWT = async (input: string, privateKey: string): Promise<string> => {
  // PEM形式の秘密鍵を処理
  const pemHeader = '-----BEGIN PRIVATE KEY-----';
  const pemFooter = '-----END PRIVATE KEY-----';
  const pemContents = privateKey
    .replace(pemHeader, '')
    .replace(pemFooter, '')
    .replace(/\s/g, '');

  // Base64デコード
  const binaryDer = atob(pemContents);
  const binaryDerArray = new Uint8Array(binaryDer.length);
  for (let i = 0; i < binaryDer.length; i++) {
    binaryDerArray[i] = binaryDer.charCodeAt(i);
  }

  // 秘密鍵をインポート
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    binaryDerArray,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );

  // 署名
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const signatureBuffer = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    data
  );

  // Base64URL形式に変換
  const signatureArray = new Uint8Array(signatureBuffer);
  let binary = '';
  for (let i = 0; i < signatureArray.length; i++) {
    binary += String.fromCharCode(signatureArray[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

// Google Sheetsからデータを取得
export const getParticipantData = async (
  spreadsheetId: string,
  range: string,
  participantEmail: string,
  credentials: ServiceAccountCredentials
): Promise<Participant | null> => {
  try {
    console.log('Fetching participant data for:', participantEmail);
    console.log('Spreadsheet ID:', spreadsheetId);
    console.log('Range:', range);

    const token = await getAccessTokenFromServiceAccount(credentials);

    const response = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to fetch data:', errorText);
      throw new Error('Failed to fetch participant data');
    }

    const data = await response.json();
    const rows = data.values;
    console.log('Fetched rows:', rows);

    if (!rows || rows.length === 0) {
      console.log('No data found');
      return null;
    }

    // ヘッダー行をスキップしてメールアドレス（B列）で検索
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      console.log(`Checking row ${i}:`, row);
      // B列（インデックス1）がメールアドレス（QRコードデータ）
      if (row[1] === participantEmail) {
        console.log('Match found at row:', i + 1);
        // 列の順序: A=参加者名、B=メールアドレス、C=振り込み状況、D=ステータス
        const participant = {
          name: row[0] || '',
          id: row[1] || '', // メールアドレス
          paymentStatus: row[2] === 'TRUE' || row[2] === 'true' || row[2] === true,
          status: determineStatus(row[3]),
        };
        console.log('Participant data:', participant);
        return participant;
      }
    }

    console.log('No matching participant found');
    return null;
  } catch (error) {
    console.error('Error fetching participant data:', error);
    throw error;
  }
};

// ステータスを決定
const determineStatus = (
  currentStatus: string
): '未入場' | '入場中' | '退出中' => {
  // 既存のステータスがある場合はそれを使用
  if (currentStatus === '未入場' || currentStatus === '入場中' || currentStatus === '退出中') {
    return currentStatus;
  }

  // デフォルトは未入場
  return '未入場';
};

// Google Sheetsのデータを更新
export const updateParticipantStatus = async (
  spreadsheetId: string,
  range: string,
  participantEmail: string,
  newStatus: string,
  credentials: ServiceAccountCredentials
): Promise<boolean> => {
  try {
    console.log('=== Starting status update ===');
    console.log('Spreadsheet ID:', spreadsheetId);
    console.log('Range:', range);
    console.log('Participant Email:', participantEmail);
    console.log('New Status:', newStatus);

    const token = await getAccessTokenFromServiceAccount(credentials);

    // まずデータを取得して行番号を特定
    const getResponse = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!getResponse.ok) {
      const errorText = await getResponse.text();
      console.error('Failed to fetch data:', errorText);
      throw new Error('Failed to fetch data for update');
    }

    const getData = await getResponse.json();
    const rows = getData.values;
    console.log('Total rows fetched:', rows?.length || 0);

    if (!rows || rows.length === 0) {
      console.error('No data found in spreadsheet');
      return false;
    }

    // メールアドレス（B列）で行を検索
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      console.log(`Checking row ${i + 1}:`, row);
      
      if (row[1] === participantEmail) {
        console.log(`Match found at row ${i + 1}`);
        
        // ステータス列（D列、インデックス3）を更新
        const sheetName = range.split('!')[0];
        const updateRange = `${sheetName}!D${i + 1}`;
        
        console.log('Update range:', updateRange);
        console.log('Update value:', newStatus);

        const updateResponse = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${updateRange}?valueInputOption=RAW`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              values: [[newStatus]],
            }),
          }
        );

        if (!updateResponse.ok) {
          const errorText = await updateResponse.text();
          console.error('Update failed:', errorText);
          throw new Error('Failed to update status');
        }

        const updateData = await updateResponse.json();
        console.log('Update response:', updateData);
        console.log('Update successful!');
        return true;
      }
    }

    console.error('Participant not found in spreadsheet');
    return false;
  } catch (error) {
    console.error('Error updating participant status:', error);
    throw error;
  }
};