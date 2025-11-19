// Author: T4professor

import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';

declare var $;

@Component({
  selector: 'app-button-renderer',
  template: `
  <ng-container *ngIf="this.params?.data != null">  
    <button 
      *ngIf="!isFotosAvailable(this.params?.data.FOTO_URL)" 
      class="btn btn-error btn-circle btn-sm"  
      style="width: 25px; height: 25px; transform: translate(-1px, -3px);">
      <i class="ti-camera" style="display: inline-block; transform: translate(-5px, -2px);"></i>
    </button>
    <button   
    *ngIf="isFotosAvailable(this.params?.data.FOTO_URL)" 
    (click)="onClick($event)"  
    class="btn btn-info btn-icon-only btn-circle btn-sm btn-air aggrid-renderer-cell-button-2"  
    style="width: 24px; height: 24px;"><i class="ti-camera"></i></button>
</ng-container>
    `
})

export class DownloadPictureButtonRendererComponent implements ICellRendererAngularComp {

  params;
  label: string;
  images: string[] = [];


  agInit(params): void {
    this.params = params;
    this.label = this.params.label || null;
  }

  refresh(params?: any): boolean {
    return true;
  }

    // Hilfsfunktion zum Überprüfen, ob Fotos vorhanden sind
    isFotosAvailable(fotoUrls: { [key: string]: string[] }): boolean {
    
  
      // Überprüfe, ob die Map nicht leer ist und ob mindestens ein Foto vorhanden ist
      var a = Object.values(fotoUrls).some((urls: string[]) => urls.length > 0);


  return a
    }

  onClick($event) {


    if (this.params.onClick instanceof Function) {

      // this.images = this.params.foto_url.map((image: any) => image.dataUrl);


      $("#picture_modal").modal('show');
      //  alert("test");

      // put anything into params u want pass into parents component
      const params = {
        event: $event,
        rowData: this.params.node.data,
        images: this.images,
      }
      this.params.onClick(params);
    }
  }
}