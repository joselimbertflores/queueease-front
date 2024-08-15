import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Subject, debounceTime, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FileUpload } from 'primeng/fileupload';
import { BadgeModule } from 'primeng/badge';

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
import { LocalVideoUrlPipe } from '../../../../pipes/local-video-url.pipe';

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
    LocalVideoUrlPipe,
  ],
  templateUrl: './branch.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchComponent implements OnInit {
  private dialogRef = inject(DynamicDialogRef);
  private formBuilder = inject(FormBuilder);

  private brachService = inject(BranchService);
  private serviceService = inject(ServiceService);
  private destroyRef = inject(DestroyRef);
  branch?: brachResponse = inject(DynamicDialogConfig).data;
  private searchSubject$ = new Subject<string>();
  private alertService = inject(AlertService);

  services = signal<serviceResponse[]>([]);
  selectedServices: serviceResponse[] = [];

  fileUpload = viewChild.required<FileUpload>('fileUpload');
  videos = signal<string[]>([]);
  FormBranch: FormGroup = this.formBuilder.group({
    name: ['', Validators.required],
    marqueeMessage: ['', Validators.required],
  });

  constructor() {
    this._listenDropdowChange();
  }

  ngOnInit(): void {
    this._loadFormData();
  }

  save() {
    if (this.FormBranch.invalid) return;
    this.brachService
      .uploadVideos(this.fileUpload().files)
      .pipe(
        switchMap((uploadedFiles) =>
          this._buildSaveMethod(
            this.selectedServices.map(({ id }) => id),
            [
              ...this.videos().map((video) => video.split('/').pop() ?? ''),
              ...uploadedFiles.files,
            ]
          )
        )
      )
      .subscribe((branch) => this.dialogRef.close(branch));
  }

  removeUploadedFile(name: string): void {
    this.videos.update((values) => values.filter((video) => video !== name));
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

  onSelectService(service: serviceResponse) {
    const duplicate = this.selectedServices.find(({ id }) => id === service.id);
    if (duplicate) {
      this.selectedServices = [...this.selectedServices];
    } else {
      this.selectedServices.push(service);
    }
  }

  get isFormValid(): boolean {
    return this.FormBranch.valid;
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
    this.videos.set(videos);
    this.selectedServices = services;
  }

  private _buildSaveMethod(services: string[], videos: string[]) {
    return this.branch
      ? this.brachService.update(this.branch.id, {
          services,
          videos,
          ...this.FormBranch.value,
        })
      : this.brachService.create({
          services,
          videos,
          form: this.FormBranch.value,
        });
  }
}
