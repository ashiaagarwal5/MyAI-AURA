// Samsung Health Integration Service
import axios, { AxiosInstance } from 'axios';

export interface HealthData {
  type: 'sleep' | 'heartRate' | 'hrv' | 'steps' | 'activity' | 'stress';
  value: number;
  unit: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export class SamsungHealthService {
  private apiClient: AxiosInstance;
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
    this.apiClient = axios.create({
      baseURL: 'https://api.samsunghealth.com',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  /**
   * Get authorization URL for OAuth flow
   */
  static getAuthUrl(): string {
    const clientId = process.env.SAMSUNG_HEALTH_CLIENT_ID;
    const redirectUri = process.env.SAMSUNG_HEALTH_REDIRECT_URI;
    const scopes = ['user.activity', 'user.sleep', 'user.heartrate'];

    return `https://account.samsung.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scopes.join(' ')}&response_type=code`;
  }

  /**
   * Exchange authorization code for tokens
   */
  static async getTokens(code: string): Promise<{ accessToken: string; refreshToken?: string }> {
    const response = await axios.post('https://account.samsung.com/oauth2/token', {
      client_id: process.env.SAMSUNG_HEALTH_CLIENT_ID,
      client_secret: process.env.SAMSUNG_HEALTH_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
    };
  }

  /**
   * Fetch sleep data
   */
  async getSleepData(startDate: Date, endDate: Date): Promise<HealthData[]> {
    try {
      const response = await this.apiClient.get('/v1/sleep', {
        params: {
          start_time: startDate.toISOString(),
          end_time: endDate.toISOString(),
        },
      });

      return (response.data.data || []).map((item: any) => ({
        type: 'sleep' as const,
        value: item.duration,
        unit: 'minutes',
        timestamp: new Date(item.start_time),
        metadata: {
          efficiency: item.efficiency,
          stages: item.stages,
        },
      }));
    } catch (error) {
      console.error('Error fetching Samsung Health sleep data:', error);
      throw new Error('Failed to fetch sleep data');
    }
  }

  /**
   * Fetch heart rate data
   */
  async getHeartRateData(startDate: Date, endDate: Date): Promise<HealthData[]> {
    try {
      const response = await this.apiClient.get('/v1/heartrate', {
        params: {
          start_time: startDate.toISOString(),
          end_time: endDate.toISOString(),
        },
      });

      return (response.data.data || []).map((item: any) => ({
        type: 'heartRate' as const,
        value: item.heart_rate,
        unit: 'bpm',
        timestamp: new Date(item.timestamp),
        metadata: {
          type: item.type, // resting, active, etc.
        },
      }));
    } catch (error) {
      console.error('Error fetching Samsung Health heart rate data:', error);
      throw new Error('Failed to fetch heart rate data');
    }
  }

  /**
   * Fetch step count
   */
  async getStepsData(startDate: Date, endDate: Date): Promise<HealthData[]> {
    try {
      const response = await this.apiClient.get('/v1/steps', {
        params: {
          start_time: startDate.toISOString(),
          end_time: endDate.toISOString(),
        },
      });

      return (response.data.data || []).map((item: any) => ({
        type: 'steps' as const,
        value: item.steps,
        unit: 'count',
        timestamp: new Date(item.timestamp),
      }));
    } catch (error) {
      console.error('Error fetching Samsung Health steps data:', error);
      throw new Error('Failed to fetch steps data');
    }
  }
}

