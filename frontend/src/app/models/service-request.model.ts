export interface ServiceRequest {
  customerName: string;
  serviceName: string;
  contactEmail: string;
  description: string;
}

export interface ServiceRequestResponse {
  id: number;
  customerName: string;
  serviceName: string;
  contactEmail: string;
  description: string;
  status: string;
}
