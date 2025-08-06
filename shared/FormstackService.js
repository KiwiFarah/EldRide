import { FORMSTACK_FIELDS, createRideBooking, getCurrentDateTime } from './types.js';

class FormstackService {
  constructor(config = {}) {
    this.apiUrl = config.apiUrl || process.env.FORMSTACK_API_URL || 'https://api.formstack.com/v2';
    this.accessToken = config.accessToken || process.env.FORMSTACK_ACCESS_TOKEN;
    this.formId = config.formId || process.env.FORMSTACK_FORM_ID;
    
    if (!this.accessToken) {
      console.warn('FormstackService: No access token provided. Using mock data.');
      this.useMockData = true;
    }
  }

  // Helper method to make API requests
  async makeRequest(endpoint, options = {}) {
    if (this.useMockData) {
      return this.getMockResponse(endpoint, options);
    }

    const url = `${this.apiUrl}${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      if (!response.ok) {
        throw new Error(`Formstack API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('FormstackService API error:', error);
      throw error;
    }
  }

  // Mock responses for development/testing
  getMockResponse(endpoint, options) {
    const mockData = {
      '/forms': {
        forms: [
          {
            id: '12345',
            name: 'EldrRide Booking Form',
            fields: Object.values(FORMSTACK_FIELDS).map(field => ({
              id: field,
              name: field.replace('field_', 'Field ')
            }))
          }
        ]
      },
      '/forms/12345/submissions': {
        submissions: this.generateMockSubmissions()
      },
      '/forms/12345/submissions/1': {
        id: '1',
        data: this.generateMockSubmissionData()
      }
    };

    // Simulate API delay
    return new Promise(resolve => {
      setTimeout(() => {
        const mockResponse = mockData[endpoint] || { error: 'Not found' };
        resolve(mockResponse);
      }, 500);
    });
  }

  generateMockSubmissions() {
    return [
      {
        id: '1',
        timestamp: '2024-01-15T10:30:00Z',
        data: this.generateMockSubmissionData()
      },
      {
        id: '2', 
        timestamp: '2024-01-16T14:20:00Z',
        data: this.generateMockSubmissionData('2')
      },
      {
        id: '3',
        timestamp: '2024-01-17T09:15:00Z', 
        data: this.generateMockSubmissionData('3')
      }
    ];
  }

  generateMockSubmissionData(id = '1') {
    const baseData = {
      [FORMSTACK_FIELDS.RIDER_NAME]: `John Doe ${id}`,
      [FORMSTACK_FIELDS.RIDER_EMAIL]: `rider${id}@example.com`,
      [FORMSTACK_FIELDS.RIDER_PHONE]: `0412 345 67${id}`,
      [FORMSTACK_FIELDS.NDIS_PARTICIPANT_ID]: `NDIS${id.padStart(6, '0')}`,
      [FORMSTACK_FIELDS.PICKUP_ADDRESS]: `${100 + parseInt(id)} Main Street, Perth WA`,
      [FORMSTACK_FIELDS.DROPOFF_ADDRESS]: `${200 + parseInt(id)} Hospital Road, Perth WA`,
      [FORMSTACK_FIELDS.PICKUP_DATE]: '2024-01-20',
      [FORMSTACK_FIELDS.PICKUP_TIME]: '09:00',
      [FORMSTACK_FIELDS.SCHEDULED_DATETIME]: '2024-01-20T09:00:00',
      [FORMSTACK_FIELDS.CAREGIVER_NAME]: `Caregiver ${id}`,
      [FORMSTACK_FIELDS.CAREGIVER_PHONE]: `0423 456 78${id}`,
      [FORMSTACK_FIELDS.PASSENGER_COUNT]: '1',
      [FORMSTACK_FIELDS.SPECIAL_REQUIREMENTS]: 'Wheelchair accessible vehicle required',
      [FORMSTACK_FIELDS.STATUS]: 'pending',
      [FORMSTACK_FIELDS.DRIVER_ID]: '',
      [FORMSTACK_FIELDS.DRIVER_NAME]: '',
      [FORMSTACK_FIELDS.DRIVER_PHONE]: '',
      [FORMSTACK_FIELDS.ESTIMATED_DURATION]: '30 minutes',
      [FORMSTACK_FIELDS.ESTIMATED_DISTANCE]: '15 km',
      [FORMSTACK_FIELDS.ACTUAL_PICKUP_TIME]: '',
      [FORMSTACK_FIELDS.ACTUAL_DROPOFF_TIME]: '',
      [FORMSTACK_FIELDS.NOTES]: '',
      [FORMSTACK_FIELDS.RIDER_ID]: `rider_${id}`,
      [FORMSTACK_FIELDS.CREATED_AT]: '2024-01-15T10:30:00Z',
      [FORMSTACK_FIELDS.UPDATED_AT]: '2024-01-15T10:30:00Z'
    };

    // Add some variation
    if (id === '2') {
      baseData[FORMSTACK_FIELDS.STATUS] = 'accepted';
      baseData[FORMSTACK_FIELDS.DRIVER_ID] = 'driver_001';
      baseData[FORMSTACK_FIELDS.DRIVER_NAME] = 'Jane Smith';
      baseData[FORMSTACK_FIELDS.DRIVER_PHONE] = '0432 123 456';
    } else if (id === '3') {
      baseData[FORMSTACK_FIELDS.STATUS] = 'completed';
      baseData[FORMSTACK_FIELDS.DRIVER_ID] = 'driver_002';
      baseData[FORMSTACK_FIELDS.DRIVER_NAME] = 'Mike Johnson';
      baseData[FORMSTACK_FIELDS.DRIVER_PHONE] = '0444 555 666';
      baseData[FORMSTACK_FIELDS.ACTUAL_PICKUP_TIME] = '2024-01-17T09:15:00';
      baseData[FORMSTACK_FIELDS.ACTUAL_DROPOFF_TIME] = '2024-01-17T09:45:00';
    }

    return baseData;
  }

  // Convert Formstack submission data to ride booking object
  submissionToRideBooking(submission) {
    const data = submission.data || submission;
    
    return createRideBooking({
      id: submission.id,
      submissionId: submission.id,
      riderId: data[FORMSTACK_FIELDS.RIDER_ID],
      riderName: data[FORMSTACK_FIELDS.RIDER_NAME],
      riderEmail: data[FORMSTACK_FIELDS.RIDER_EMAIL],
      riderPhone: data[FORMSTACK_FIELDS.RIDER_PHONE],
      ndisParticipantId: data[FORMSTACK_FIELDS.NDIS_PARTICIPANT_ID],
      pickupAddress: data[FORMSTACK_FIELDS.PICKUP_ADDRESS],
      dropoffAddress: data[FORMSTACK_FIELDS.DROPOFF_ADDRESS],
      pickupDate: data[FORMSTACK_FIELDS.PICKUP_DATE],
      pickupTime: data[FORMSTACK_FIELDS.PICKUP_TIME],
      scheduledDateTime: data[FORMSTACK_FIELDS.SCHEDULED_DATETIME],
      caregiverName: data[FORMSTACK_FIELDS.CAREGIVER_NAME],
      caregiverPhone: data[FORMSTACK_FIELDS.CAREGIVER_PHONE],
      passengerCount: parseInt(data[FORMSTACK_FIELDS.PASSENGER_COUNT]) || 1,
      specialRequirements: data[FORMSTACK_FIELDS.SPECIAL_REQUIREMENTS],
      status: data[FORMSTACK_FIELDS.STATUS],
      driverId: data[FORMSTACK_FIELDS.DRIVER_ID],
      driverName: data[FORMSTACK_FIELDS.DRIVER_NAME],
      driverPhone: data[FORMSTACK_FIELDS.DRIVER_PHONE],
      estimatedDuration: data[FORMSTACK_FIELDS.ESTIMATED_DURATION],
      estimatedDistance: data[FORMSTACK_FIELDS.ESTIMATED_DISTANCE],
      actualPickupTime: data[FORMSTACK_FIELDS.ACTUAL_PICKUP_TIME],
      actualDropoffTime: data[FORMSTACK_FIELDS.ACTUAL_DROPOFF_TIME],
      notes: data[FORMSTACK_FIELDS.NOTES],
      createdAt: data[FORMSTACK_FIELDS.CREATED_AT] || submission.timestamp,
      updatedAt: data[FORMSTACK_FIELDS.UPDATED_AT] || submission.timestamp
    });
  }

  // Convert ride booking object to Formstack submission data
  rideBookingToSubmission(rideBooking) {
    return {
      [FORMSTACK_FIELDS.RIDER_NAME]: rideBooking.riderName,
      [FORMSTACK_FIELDS.RIDER_EMAIL]: rideBooking.riderEmail,
      [FORMSTACK_FIELDS.RIDER_PHONE]: rideBooking.riderPhone,
      [FORMSTACK_FIELDS.NDIS_PARTICIPANT_ID]: rideBooking.ndisParticipantId,
      [FORMSTACK_FIELDS.PICKUP_ADDRESS]: rideBooking.pickupAddress,
      [FORMSTACK_FIELDS.DROPOFF_ADDRESS]: rideBooking.dropoffAddress,
      [FORMSTACK_FIELDS.PICKUP_DATE]: rideBooking.pickupDate,
      [FORMSTACK_FIELDS.PICKUP_TIME]: rideBooking.pickupTime,
      [FORMSTACK_FIELDS.SCHEDULED_DATETIME]: rideBooking.scheduledDateTime,
      [FORMSTACK_FIELDS.CAREGIVER_NAME]: rideBooking.caregiverName,
      [FORMSTACK_FIELDS.CAREGIVER_PHONE]: rideBooking.caregiverPhone,
      [FORMSTACK_FIELDS.PASSENGER_COUNT]: rideBooking.passengerCount.toString(),
      [FORMSTACK_FIELDS.SPECIAL_REQUIREMENTS]: rideBooking.specialRequirements,
      [FORMSTACK_FIELDS.STATUS]: rideBooking.status,
      [FORMSTACK_FIELDS.DRIVER_ID]: rideBooking.driverId,
      [FORMSTACK_FIELDS.DRIVER_NAME]: rideBooking.driverName,
      [FORMSTACK_FIELDS.DRIVER_PHONE]: rideBooking.driverPhone,
      [FORMSTACK_FIELDS.ESTIMATED_DURATION]: rideBooking.estimatedDuration,
      [FORMSTACK_FIELDS.ESTIMATED_DISTANCE]: rideBooking.estimatedDistance,
      [FORMSTACK_FIELDS.ACTUAL_PICKUP_TIME]: rideBooking.actualPickupTime,
      [FORMSTACK_FIELDS.ACTUAL_DROPOFF_TIME]: rideBooking.actualDropoffTime,
      [FORMSTACK_FIELDS.NOTES]: rideBooking.notes,
      [FORMSTACK_FIELDS.RIDER_ID]: rideBooking.riderId,
      [FORMSTACK_FIELDS.CREATED_AT]: rideBooking.createdAt,
      [FORMSTACK_FIELDS.UPDATED_AT]: getCurrentDateTime()
    };
  }

  // Get all forms (for admin interface)
  async getForms() {
    try {
      const response = await this.makeRequest('/forms');
      return response.forms || [];
    } catch (error) {
      console.error('Error fetching forms:', error);
      return [];
    }
  }

  // Get all submissions for a form
  async getSubmissions(formId = this.formId) {
    try {
      const response = await this.makeRequest(`/forms/${formId}/submissions`);
      const submissions = response.submissions || [];
      return submissions.map(submission => this.submissionToRideBooking(submission));
    } catch (error) {
      console.error('Error fetching submissions:', error);
      return [];
    }
  }

  // Get a specific submission
  async getSubmission(submissionId, formId = this.formId) {
    try {
      const response = await this.makeRequest(`/forms/${formId}/submissions/${submissionId}`);
      return this.submissionToRideBooking(response);
    } catch (error) {
      console.error('Error fetching submission:', error);
      return null;
    }
  }

  // Create a new submission (book a ride)
  async createSubmission(rideBooking, formId = this.formId) {
    try {
      const submissionData = this.rideBookingToSubmission(rideBooking);
      
      const response = await this.makeRequest(`/forms/${formId}/submissions`, {
        method: 'POST',
        body: JSON.stringify({ data: submissionData })
      });

      return this.submissionToRideBooking({
        id: response.id,
        data: submissionData
      });
    } catch (error) {
      console.error('Error creating submission:', error);
      throw error;
    }
  }

  // Update an existing submission
  async updateSubmission(submissionId, rideBooking, formId = this.formId) {
    try {
      const submissionData = this.rideBookingToSubmission(rideBooking);
      
      const response = await this.makeRequest(`/forms/${formId}/submissions/${submissionId}`, {
        method: 'PUT',
        body: JSON.stringify({ data: submissionData })
      });

      return this.submissionToRideBooking({
        id: submissionId,
        data: submissionData
      });
    } catch (error) {
      console.error('Error updating submission:', error);
      throw error;
    }
  }

  // Delete a submission (cancel a ride)
  async deleteSubmission(submissionId, formId = this.formId) {
    try {
      await this.makeRequest(`/forms/${formId}/submissions/${submissionId}`, {
        method: 'DELETE'
      });
      return true;
    } catch (error) {
      console.error('Error deleting submission:', error);
      throw error;
    }
  }

  // Get rides for a specific rider
  async getRidesByRider(riderId) {
    try {
      const allRides = await this.getSubmissions();
      return allRides.filter(ride => ride.riderId === riderId);
    } catch (error) {
      console.error('Error fetching rides for rider:', error);
      return [];
    }
  }

  // Get rides for a specific driver
  async getRidesByDriver(driverId) {
    try {
      const allRides = await this.getSubmissions();
      return allRides.filter(ride => ride.driverId === driverId);
    } catch (error) {
      console.error('Error fetching rides for driver:', error);
      return [];
    }
  }

  // Get available rides (no driver assigned)
  async getAvailableRides() {
    try {
      const allRides = await this.getSubmissions();
      return allRides.filter(ride => !ride.driverId && ride.status === 'pending');
    } catch (error) {
      console.error('Error fetching available rides:', error);
      return [];
    }
  }

  // Assign a driver to a ride
  async assignDriverToRide(submissionId, driverId, driverName, driverPhone) {
    try {
      const submission = await this.getSubmission(submissionId);
      if (!submission) {
        throw new Error('Submission not found');
      }

      const updatedRide = {
        ...submission,
        driverId,
        driverName,
        driverPhone,
        status: 'accepted',
        updatedAt: getCurrentDateTime()
      };

      return await this.updateSubmission(submissionId, updatedRide);
    } catch (error) {
      console.error('Error assigning driver to ride:', error);
      throw error;
    }
  }

  // Update ride status
  async updateRideStatus(submissionId, status, additionalData = {}) {
    try {
      const submission = await this.getSubmission(submissionId);
      if (!submission) {
        throw new Error('Submission not found');
      }

      const updatedRide = {
        ...submission,
        status,
        ...additionalData,
        updatedAt: getCurrentDateTime()
      };

      return await this.updateSubmission(submissionId, updatedRide);
    } catch (error) {
      console.error('Error updating ride status:', error);
      throw error;
    }
  }

  // Mark ride as completed
  async completeRide(submissionId, actualPickupTime, actualDropoffTime, notes = '') {
    try {
      const submission = await this.getSubmission(submissionId);
      if (!submission) {
        throw new Error('Submission not found');
      }

      const updatedRide = {
        ...submission,
        status: 'completed',
        actualPickupTime,
        actualDropoffTime,
        notes,
        updatedAt: getCurrentDateTime()
      };

      return await this.updateSubmission(submissionId, updatedRide);
    } catch (error) {
      console.error('Error completing ride:', error);
      throw error;
    }
  }

  // Export submissions as CSV
  async exportSubmissionsAsCSV(formId = this.formId) {
    try {
      const submissions = await this.getSubmissions(formId);
      
      if (submissions.length === 0) {
        return '';
      }

      const headers = [
        'ID', 'Rider Name', 'Rider Email', 'Rider Phone', 'NDIS ID',
        'Pickup Address', 'Dropoff Address', 'Date', 'Time', 'Status',
        'Driver Name', 'Driver Phone', 'Created At'
      ];

      const csvRows = [headers.join(',')];

      submissions.forEach(ride => {
        const row = [
          ride.id,
          `"${ride.riderName}"`,
          ride.riderEmail,
          ride.riderPhone,
          ride.ndisParticipantId,
          `"${ride.pickupAddress}"`,
          `"${ride.dropoffAddress}"`,
          ride.pickupDate,
          ride.pickupTime,
          ride.status,
          ride.driverName,
          ride.driverPhone,
          ride.createdAt
        ];
        csvRows.push(row.join(','));
      });

      return csvRows.join('\n');
    } catch (error) {
      console.error('Error exporting submissions:', error);
      throw error;
    }
  }

  // Get upcoming rides (for notifications)
  async getUpcomingRides(hoursAhead = 24) {
    try {
      const allRides = await this.getSubmissions();
      const now = new Date();
      const futureTime = new Date(now.getTime() + (hoursAhead * 60 * 60 * 1000));

      return allRides.filter(ride => {
        const rideTime = new Date(ride.scheduledDateTime);
        return rideTime > now && rideTime <= futureTime && ride.status !== 'cancelled';
      });
    } catch (error) {
      console.error('Error fetching upcoming rides:', error);
      return [];
    }
  }
}

export default FormstackService;