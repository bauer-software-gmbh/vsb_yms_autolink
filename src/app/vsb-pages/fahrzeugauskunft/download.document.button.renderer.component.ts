import { GlobalService } from './../../vsb-providers/global.service';
import { AlertService } from './../../vsb-providers/alert.service';
import { DataService } from './../../vsb-providers/data.service';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
// Author: T4professor

import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';

declare var $;

@Component({
  selector: 'app-button-renderer',
  template: `

<ng-container *ngIf="this.params?.data != null">  

    <button   *ngIf="!this.params?.data?.FILE_EXIST" class="btn btn-info btn-icon-only btn-circle btn-sm btn-air aggrid-renderer-cell-button-1"  style="width: 24px; height: 24px;"><i class="ti-download"></i></button>
    <button   *ngIf="this.params?.data?.FILE_EXIST" (click)="onClick($event)" class="btn btn-info btn-icon-only btn-circle btn-sm btn-air aggrid-renderer-cell-button-2"  style="width: 24px; height: 24px;"><i class="ti-download"></i></button>
    </ng-container>
    `




})

export class DownloadDocumentButtonRendererComponent implements ICellRendererAngularComp {


  constructor(public globalService : GlobalService, private dataService : DataService, private alertService : AlertService, 
    private spinnerService: NgxLoadingSpinnerService ) {

    }


  params;
  label: string;
  

  agInit(params): void {
    this.params = params;
    this.label = this.params.label || null;
  }

  refresh(params?: any): boolean {
    return true;
  }

  onClick($event) {
    if (this.params.onClick instanceof Function) {

        $('#service_list').modal('show');


      // put anything into params u want pass into parents component
      const params = {
        event: $event,
        rowData: this.params.node.data
        // ...something
      }
      this.params.onClick(params);

    }
  }
}