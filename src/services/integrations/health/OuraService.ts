// Oura Ring Integration Service
import axios, { AxiosInstance } from 'axios';

export interface OuraData {
  sleep?: {
    duration: number;
    efficiency: number;
    hrv: number;
    restingHeartRate: number;
  };
  activity?: {
    steps: number;
    activeMinutes: number;
    calories: number;
  };
  readiness?: {
    score: number;
    hrv: number;
    restingHeartRate: number;
  };
}

export class OuraService {
  private apiClient: AxiosInstance;
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
    this.apiClient = axios.create({
      baseURL: 'https://api.ouraring.com/v2',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  /**
   * Get authorization URL for OAuth flow
   */
  static getAuthUrl(): string {
    const clientId = process.env.OURA_CLIENT_ID;
    const redirectUri = process.env.OURA_REDIRECT_URI;
    const scopes = ['personal', 'daily'];

    return `https://cloud.ouraring.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scopes.join(' ')}`;
  }

  /**
   * Exchange authorization code for tokens
   */
  static async getTokens(code: string): Promise<{ accessToken: string; refreshToken?: string }> {
    const response = await axios.post('https://api.ouraring.com/oauth/token', {
      grant_type: 'authorization_code',
      client_id: process.env.OURA_CLIENT_ID,
      client_secret: process.env.OURA_CLIENT_SECRET,
      code,
      redirect_uri: process.env.OURA_REDIRECT_URI,
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
    };
  }

  /**
   * Fetch sleep data
   */
  async getSleepData(startDate: Date, endDate: Date): Promise<OuraData[]> {
    try {
      const response = await this.apiClient.get('/usercollection/sleep', {
        params: {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
        },
      });

      return (response.data.data || []).map((item: any) => ({
        sleep: {
          duration: item.total_sleep_duration,
          efficiency: item.efficiency,
          hrv: item.hrv_balance,
          restingHeartRate: item.average_heart_rate,
        },
      }));
    } catch (error) {
      console.error('Error fetching Oura sleep data:', error);
      throw new Error('Failed to fetch Oura sleep data');
    }
  }

  /**
   * Fetch activity data
   */
  async getActivityData(startDate: Date, endDate: Date): Promise<OuraData[]> {
    try {
      const response = await this.apiClient.get('/usercollection/daily_activity', {
        params: {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
        },
      });

      return (response.data.data || []).map((item: any) => ({
        activity: {
          steps: item.steps,
          activeMinutes: item.active_calories,
          calories: item.total_calories,
        },
      }));
    } catch (error) {
      console.error('Error fetching Oura activity data:', error);
      throw new Error('Failed to fetch Oura activity data');
    }
  }

  /**
   * Fetch readiness score
   */
  async getReadinessData(startDate: Date, endDate: Date): Promise<OuraData[]> {
    try {
      const response = await this.apiClient.get('/usercollection/daily_readiness', {
        params: {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
        },
      });

      return (response.data.data || []).map((item: any) => ({
        readiness: {
          score: item.score,
          hrv: item.hrv_balance,
          restingHeartRate: item.resting_heart_rate,
        },
      }));
    } catch (error) {
      console.error('Error fetching Oura readiness data:', error);
      throw new Error('Failed to fetch Oura readiness data');
    }
  }
}

