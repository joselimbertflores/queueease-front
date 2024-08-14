import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'localVideoUrl',
  standalone: true,
})
export class LocalVideoUrlPipe implements PipeTransform {
  transform(file: File): string {
    return URL.createObjectURL(file);
  }
}
