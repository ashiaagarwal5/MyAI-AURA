// Canvas LMS Calendar Integration Service
// Canvas provides calendar events through their API

import axios, { AxiosInstance } from 'axios';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
  courseId?: string;
  assignmentId?: string;
}

export class CanvasService {
  private apiClient: AxiosInstance;
  private accessToken: string;
  private baseUrl: string;

  constructor(baseUrl: string, accessToken: string) {
    this.baseUrl = baseUrl;
    this.accessToken = accessToken;
    this.apiClient = axios.create({
      baseURL: baseUrl,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  /**
   * Get authorization URL for OAuth flow (if Canvas supports it)
   * Many Canvas instances use API tokens instead
   */
  static getAuthUrl(canvasUrl: string): string {
    // Canvas OAuth flow URL
    return `${canvasUrl}/login/oauth2/auth`;
  }

  /**
   * Fetch calendar events from Canvas
   */
  async getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
    try {
      // Canvas calendar API endpoint
      const response = await this.apiClient.get('/api/v1/calendar_events', {
        params: {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          type: 'event',
        },
      });

      return (response.data || []).map((event: any) => ({
        id: event.id.toString(),
        title: event.title || 'Untitled Event',
        start: new Date(event.start_at),
        end: new Date(event.end_at || event.start_at),
        description: event.description,
        location: event.location_name,
        courseId: event.context_code?.replace('course_', ''),
        assignmentId: event.assignment_id?.toString(),
      }));
    } catch (error) {
      console.error('Error fetching Canvas events:', error);
      throw new Error('Failed to fetch Canvas events');
    }
  }

  /**
   * Get assignments (which appear on calendar)
   */
  async getAssignments(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
    try {
      const response = await this.apiClient.get('/api/v1/calendar_events', {
        params: {
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          type: 'assignment',
        },
      });

      return (response.data || []).map((event: any) => ({
        id: `assignment_${event.assignment_id}`,
        title: event.title || 'Untitled Assignment',
        start: new Date(event.start_at),
        end: new Date(event.due_at || event.start_at),
        description: event.description,
        courseId: event.context_code?.replace('course_', ''),
        assignmentId: event.assignment_id?.toString(),
      }));
    } catch (error) {
      console.error('Error fetching Canvas assignments:', error);
      throw new Error('Failed to fetch Canvas assignments');
    }
  }
}

