import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Patient } from '@app/data/types';
import { age, formatDate } from '@app/lib/format';
import { DataTableComponent, DataColumn } from '../ui/data-table.component';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-patient-table',
  standalone: true,
  imports: [TranslocoModule, DataTableComponent, AvatarComponent, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-data-table [columns]="columns()" [data]="patients" [pageSize]="pageSize" [searchable]="false" />

      <ng-template #nameCell let-p>
        <button type="button" (click)="select.emit(p)" class="flex items-center gap-3 text-left">
          <app-avatar [src]="p.photo" [name]="p.name" size="sm" />
          <div>
            <p class="font-medium text-heading hover:text-brand-600">{{ p.name }}</p>
            <p class="text-xs text-muted">{{ p.email }}</p>
          </div>
        </button>
      </ng-template>

      <ng-template #ageCell let-p>
        <span class="text-muted">{{ t('patients.ageYears', { count: ageOf(p.birthdate) }) }} · {{ t('patients.sexes.' + p.sex) }}</span>
      </ng-template>

      <ng-template #cityCell let-p>
        <span class="text-muted">{{ p.city }}</span>
      </ng-template>

      <ng-template #teleconsultsCell let-p>
        <app-badge color="brand" variant="soft" icon="video">{{ p.teleconsults }}</app-badge>
      </ng-template>

      <ng-template #lastConsultCell let-p>
        @if (p.lastConsult) {
          <span class="text-muted">{{ dateOf(p.lastConsult) }}</span>
        } @else {
          <span class="text-xs text-muted">—</span>
        }
      </ng-template>

      <ng-template #actionsCell let-p>
        <div class="flex justify-end">
          <button
            type="button"
            (click)="select.emit(p)"
            class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
            [attr.aria-label]="t('patients.openHistory')"
          >
            <app-icon name="chevron-right" [size]="16" />
          </button>
        </div>
      </ng-template>
    </ng-container>
  `,
})
export class PatientTableComponent implements AfterViewInit {
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());
  private ready = signal(false);

  @Input() patients: Patient[] = [];
  @Input() pageSize = 8;
  @Output() select = new EventEmitter<Patient>();

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Patient }>;
  @ViewChild('ageCell', { static: true }) ageCell!: TemplateRef<{ $implicit: Patient }>;
  @ViewChild('cityCell', { static: true }) cityCell!: TemplateRef<{ $implicit: Patient }>;
  @ViewChild('teleconsultsCell', { static: true }) teleconsultsCell!: TemplateRef<{ $implicit: Patient }>;
  @ViewChild('lastConsultCell', { static: true }) lastConsultCell!: TemplateRef<{ $implicit: Patient }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Patient }>;

  ageOf = age;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  ngAfterViewInit() {
    this.ready.set(true);
  }

  dateOf(iso: string) {
    return formatDate(iso, this.lang());
  }

  readonly columns = computed<DataColumn<Patient>[]>(() => {
    this.lang();
    this.ready();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('patients.columns.name'), cell: this.nameCell },
      { key: 'age', header: t('patients.columns.age'), accessor: (p) => age(p.birthdate), cell: this.ageCell },
      { key: 'city', header: t('patients.columns.city'), cell: this.cityCell },
      { key: 'teleconsults', header: t('patients.columns.teleconsults'), cell: this.teleconsultsCell },
      { key: 'lastConsult', header: t('patients.columns.lastConsult'), cell: this.lastConsultCell },
      { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell },
    ];
  });
}
