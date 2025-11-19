import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-gender-renderer',
  template: ` 
  
  <div class="fahrzeugstatus-renderer" [innerHTML]="innerHTML" style='white-space: nowrap; overflow: hidden; text-overflow: ellipsis;'>
  </div> `,
  
})
export class FahrzeugstatusRenderer implements ICellRendererAngularComp {
  public imageSource!: string;
   public value: any;
   public innerHTML;
 
  agInit(params: ICellRendererParams): void {

    let html = "";

    if (params.node.allLeafChildren !== undefined) {
      return;
    }
    
    if (params.data.LAGDL_STATUS == "L") {
      html +=
        "<img src='./assets/img/fahrzeugstatus_icons/lager_only.png' title='Lager' alt='Lager'>";
    } else if (params.data.LAGDL_STATUS == "S") {
      html +=
        "<img src='./assets/img/fahrzeugstatus_icons/service_only.png' title='Service' alt='Service'>";
    } else if (params.data.LAGDL_STATUS == "A") {
      html +=
        "<img src='./assets/img/fahrzeugstatus_icons/service_lager.png' title='Service & Lager' alt='Service & Lager'>";
    }

    if (params.data.SPERREN_STATUS == "D") {
      html +=
        "<img src='./assets/img/fahrzeugstatus_icons/sperren_red.png' title='Sperre aktiv' alt='Sperre aktiv'>";
    } else if (params.data.SPERREN_STATUS == "B") {
      html +=
        "<img src='./assets/img/fahrzeugstatus_icons/sperren_green.png' title='Sperre aufgehoben' alt='Sperre aufgehoben'>";
    }


    this.innerHTML = html; 

  }

  refresh(params: ICellRendererParams) {
   return false;
  }
}
