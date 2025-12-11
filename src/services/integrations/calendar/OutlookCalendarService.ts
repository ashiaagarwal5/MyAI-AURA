// Microsoft Outlook Calendar Integration Service
import axios, { AxiosInstance } from 'axios';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
  isAllDay?: boolean;
  recurrence?: string[];
}

export class OutlookCalendarService {
  private apiClient: AxiosInstance;
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
    this.apiClient = axios.create({
      baseURL: 'https://graph.microsoft.com/v1.0',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  /**
   * Get authorization URL for OAuth flow
   */
  static getAuthUrl(): string {
    const clientId = process.env.OUTLOOK_CLIENT_ID;
    const redirectUri = process.env.OUTLOOK_REDIRECT_URI || 'http://localhost:3000/api/auth/outlook/callback';
    const scopes = ['Calendars.Read', 'offline_access'];

    const params = new URLSearchParams({
      client_id: clientId!,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: scopes.join(' '),
      response_mode: 'query',
    });

    return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for tokens
   */
  static async getTokens(code: string): Promise<{ accessToken: string; refreshToken?: string }> {
    const clientId = process.env.OUTLOOK_CLIENT_ID;
    const clientSecret = process.env.OUTLOOK_CLIENT_SECRET;
    const redirectUri = process.env.OUTLOOK_REDIRECT_URI || 'http://localhost:3000/api/auth/outlook/callback';

    const response = await axios.post('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
    };
  }

  /**
   * Fetch events from Outlook calendar
   */
  async getEvents(startDate: Date, endDate: Date, calendarId: string = 'primary'): Promise<CalendarEvent[]> {
    try {
      const endpoint = calendarId === 'primary' 
        ? '/me/calendar/calendarView'
        : `/me/calendars/${calendarId}/calendarView`;

      const response = await this.apiClient.get(endpoint, {
        params: {
          startDateTime: startDate.toISOString(),
          endDateTime: endDate.toISOString(),
          $orderby: 'start/dateTime',
        },
      });

      return (response.data.value || []).map((event: any) => ({
        id: event.id,
        title: event.subject || 'Untitled Event',
        start: new Date(event.start.dateTime),
        end: new Date(event.end.dateTime),
        description: event.body?.content,
        location: event.location?.displayName,
        isAllDay: event.isAllDay || false,
        recurrence: event.recurrence ? [JSON.stringify(event.recurrence)] : undefined,
      }));
    } catch (error) {
      console.error('Error fetching Outlook Calendar events:', error);
      throw new Error('Failed to fetch Outlook Calendar events');
    }
  }

  /**
   * Get list of available calendars
   */
  async getCalendars(): Promise<Array<{ id: string; name: string; primary: boolean }>> {
    try {
      const response = await this.apiClient.get('/me/calendars');
      return (response.data.value || []).map((cal: any) => ({
        id: cal.id,
        name: cal.name,
        primary: cal.id === 'primary',
      }));
    } catch (error) {
      console.error('Error fetching calendars:', error);
      throw new Error('Failed to fetch calendars');
    }
  }
}

