interface branchProps {
  name: string;
  videos: string[];
  services: string[];
  marqueeMessage: string;
}

export class CreateBranchDto {
  name: string;
  videos: string[];
  services: string[];
  marqueeMessage: string;

  static fromForm(form: any, services: string[], videos: string[]) {
    return new CreateBranchDto({
      marqueeMessage: form['marqueeMessage'],
      name: form['name'],
      services: services,
      videos: videos,
    });
  }

  constructor({ name, services, videos, marqueeMessage }: branchProps) {
    this.name = name;
    this.videos = videos;
    this.services = services;
    this.marqueeMessage = marqueeMessage;
  }
}
