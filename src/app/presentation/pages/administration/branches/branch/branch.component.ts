import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, switchMap } from 'rxjs';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FileUpload, UploadEvent } from 'primeng/fileupload';
import {
  brachResponse,
  serviceResponse,
} from '../../../../../infrastructure/interfaces';
import {
  AlertService,
  BranchService,
  ServiceService,
} from '../../../../services';
import { PrimengModule } from '../../../../../primeng.module';
import { SecureUrlPipe } from '../../../../pipes/secure-url.pipe';
import { BadgeModule } from 'primeng/badge';

interface video {
  url: string;
  name: string;
}
@Component({
  selector: 'app-branch',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    PrimengModule,
    SecureUrlPipe,
    BadgeModule,
  ],
  templateUrl: './branch.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchComponent implements OnInit {
  private brachService = inject(BranchService);
  private serviceService = inject(ServiceService);
  private ref = inject(DynamicDialogRef);
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  branch?: brachResponse = inject(DynamicDialogConfig).data;
  private searchSubject$ = new Subject<string>();
  private alertService = inject(AlertService);

  services = signal<serviceResponse[]>([]);
  selectedServices: serviceResponse[] = [];

  fileNamesToUpload: string[] = [];
  FormBranch: FormGroup = this.fb.group({
    name: ['', Validators.required],
    marqueeMessage: ['', Validators.required],
  });
  videos = signal<video[]>([]);

  @ViewChild('fileUpload') fileUpload!: FileUpload;

  constructor() {
    this._listenDropdowChange();
  }

  ngOnInit(): void {
    this._loadFormData();
  }

  save() {
    if (this.FormBranch.invalid) return;
    const services = this.selectedServices.map(({ id }) => id);
    const subscription = this.branch
      ? this.brachService.update(this.branch.id, {
          services: services,
          videos: this.fileNamesToUpload,
          ...this.FormBranch.value,
        })
      : this.brachService.create(
          this.FormBranch.value,
          services,
          this.fileNamesToUpload
        );
    subscription.subscribe((branch) => this.ref.close(branch));

    this.brachService
      .uploadVideos(this.fileUpload.files)
      .pipe(
        switchMap(({ files }) => {
          this.fileNamesToUpload.push(...files);
          const subscription = this.branch
            ? this.brachService.update(this.branch.id, {
                services,
                videos: this.fileNamesToUpload,
                ...this.FormBranch.value,
              })
            : this.brachService.create(
                this.FormBranch.value,
                services,
                this.fileNamesToUpload
              );
          return subscription;
        })
      )
      .subscribe((data) => {
        this.ref.close(data);
      });
  }

  onFilterDropdown(term: string) {
    if (!term) return;
    this.searchSubject$.next(term);
  }

  searchServices(term: string) {
    this.serviceService
      .searchAvailables(term)
      .subscribe((services) => this.services.set(services));
  }

  onSelectFiles(files: File[]) {}

  upload(files: File[]) {
    console.log('upload files', files);
  }

  onUploadVideos(files: File[]): void {
    this.brachService.uploadVideos(files).subscribe((data) => {
      this.fileNamesToUpload.push(...data.files);
    });
  }

  removeUploadedVideo(name: string) {
    this.fileNamesToUpload = this.fileNamesToUpload.filter((el) => el !== name);
    this.videos.update((values) => values.filter((el) => el.name !== name));
  }

  onSelectService(service: serviceResponse) {
    const duplicate = this.selectedServices.find(({ id }) => id === service.id);
    if (duplicate) {
      this.selectedServices = [...this.selectedServices];
    } else {
      this.selectedServices.push(service);
    }
  }

  get isFormValid(): boolean {
    return this.FormBranch.valid && this.selectedServices.length > 0;
  }

  get maxFileSize() {
    return 1 * 1024 * 1024 * 2024;
  }

  private _listenDropdowChange() {
    this.searchSubject$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        debounceTime(350),
        switchMap((value) => this.serviceService.searchAvailables(value))
      )
      .subscribe((services) => this.services.set(services));
  }

  private _loadFormData(): void {
    if (!this.branch) return;
    const { services, videos, ...props } = this.branch;
    this.FormBranch.patchValue({ ...props });
    this.fileNamesToUpload = videos.map((el) => el.name);
    this.videos.set(videos);
    this.selectedServices = services;
  }
}
