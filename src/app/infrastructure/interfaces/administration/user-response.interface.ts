export interface userResponse {
  id: string;
  fullname: string;
  login: string;
  roles: string[];
  isActive: boolean;
  jobtitle?:string
}
