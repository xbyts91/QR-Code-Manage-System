export interface Participant {
  name: string;
  id: string;
  paymentStatus: boolean;
  status: '未入場' | '入場中' | '退出中';
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  range: string;
  credentials: ServiceAccountCredentials;
}

export interface ServiceAccountCredentials {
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