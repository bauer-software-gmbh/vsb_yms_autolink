import { GetContextMenuItemsParams, GetRowIdParams, MenuItemDef, RowNode } from 'ag-grid-community';

import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener, NgZone, ElementRef, ChangeDetectorRef } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { ToastsManager } from 'ng2-toastr';
import { formatDate } from '@angular/common';
import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';
import { MbscFormOptions, MbscSelectOptions } from '@mobiscroll/angular';
import { isNumeric } from 'rxjs/internal-compatibility';

import {
  CdkDrag,
  CdkDragDrop,
  copyArrayItem,
  moveItemInArray,
  transferArrayItem
} from "@angular/cdk/drag-drop";
declare var $;
declare var moment;
declare const WinBox: any;

@Component({
  selector: 'app-permission',
  templateUrl: './verwalten-platzzuordnung.component.html',
})
export class VerwaltenPlaetzuordnungComponent {
  @ViewChild('container') container: ElementRef;
  
  constructor(private ngZone : NgZone, private spinnerService: NgxLoadingSpinnerService, private cdRef: ChangeDetectorRef, private translate: TranslateService, private dataService: DataService, private alertService: AlertService) {

  }
  activeDropListId: string | null = null;
  betriebspunkte: any;

  platzzuordnungen: any;
  fixedPlatzzuordnungen: any;
  filteredPlatzzuordnungen: any;
  filterTextZuordnung: string = "";
  filterTextBetriebspunkte: string = "";
  filteredBetriebspunkte: any;
  dynamicListIds: string[] = [];
  platzzuordnungHasChanged = false;
  originalIndex: any = null; // Storing the original item or its index

  multi: MbscFormOptions = {
    theme: "ios",
    themeVariant: "light",
    lang: "de",
    inputStyle: "box",
    labelStyle: "floating",
  };

  single: MbscFormOptions = {
    lang: 'de',
    theme: 'ios',
    themeVariant: 'light'
  };

  addzuordnung_array: {
    winbox: any;
    winbox_id: any;
    modus: string;
    zuordnung_obj: any;
    groupedData: any;
    dragEvent: any;
    selectedIndex: number,
    form_submitted: boolean
  }[] = [];


  addausschluss_array: {
    winbox: any;
    winbox_id: any;
    modus: string;
    ausschluss_obj: any;
    platzzuordnung: any,
    form_submitted: boolean
  }[] = [];

  optionsSelectFilter: MbscSelectOptions = {
    display: "bubble",
    filter: true,
    buttons: ['cancel', "clear"]
  };

  ngOnInit() {
    this.getPlatzzuordnungData();
  }

  refresh_button_disable = false;
  title = "angular-material-drag-and-drop-lists";
  optionSelected = 1;

  onChange($event) {
    this.optionSelected = $event.value;
  }

  allowDrop = (drag: any, drop: any) => {
    if (drop.id === "includeList" && this.optionSelected === 1) {
      return true;
    } else if (drop.id === "excludeList" && this.optionSelected === 2) {
      return true;
    } else {
      return false;
    }
  };


  onClearSelect(reference, feld) {

    if (reference == null || reference == undefined) {
      return;
    }

    feld.value = "";
    reference.instance.setVal("");
    reference.instance.refresh();
    reference.instance.hide();
  }


  dragEntered(parentZuordnung) {
    this.activeDropListId = 'cont' + parentZuordnung.ZUOGRUPP;
  }


  getErrorMessage(field: string, form: any) {
    return "Feld ist erforderlich";
  }

  getNewAusschlusskriterienObject() {
    return {
      ZUPOHERS: { value: '', felder: 'FZDHERST', data_list: [] },
      ZUPOKNDN: { value: '', felder: 'ZUOKNDNR', data_list: [] },
      ZUPOHAEN: { value: '', felder: 'ZUOHAENR', data_list: [] },
      ZUPOGEBK: { value: '', felder: 'FZDGEBKZ', data_list: [] },
      ZUPOGEBI: "",
      ZUPORELK: { value: '', felder: 'FZDRELKZ', data_list: [] },
      ZUPORELA: "",
      ZUPOGEGR: { value: '', felder: 'ZUOGEGRP', data_list: [] },
      ZUPOREGR: { value: '', felder: 'ZUOREGRP', data_list: [] },
      ZUPOFZKE: { value: '', felder: 'ZUOFZKEN', data_list: [] },
      ZUPOLAGT: { value: '', felder: 'ZUOLAGTY', data_list: [] },
      ZUPOTYPG: { value: '', felder: 'FZGTYPGR', data_list: [] },
    }
  }

  test() {
    alert("test");
  }

  getNewPlatzzuordnungObject() {
    return {
      ZUOMANDA: "",
      ZUOFIRMA: "",
      ZUOGRUPP: "0",
      ZUOFOLGE: "0",
      ZUOBEPKT: { value: '', felder: 'ZUOBEPKT', data_list: [] },
      ZUOHERST: { value: '', felder: 'FZDHERST', data_list: [] },
      ZUOKNDNR: { value: '', felder: 'ZUOKNDNR', data_list: [] },
      ZUOHAENR: { value: '', felder: 'ZUOHAENR', data_list: [] },
      ZUOGEBKZ: { value: '', felder: 'FZDGEBKZ', data_list: [] },
      ZUOGEBIE: "",
      ZUORELKZ: { value: '', felder: 'FZDRELKZ', data_list: [] },
      ZUORELAT: "",
      ZUOGEGRP: { value: '', felder: 'ZUOGEGRP', data_list: [] },
      ZUOREGRP: { value: '', felder: 'ZUOREGRP', data_list: [] },
      ZUOFZKEN: { value: '', felder: 'ZUOFZKEN', data_list: [] },
      ZUOLAGTY: { value: '', felder: 'ZUOLAGTY', data_list: [] },
      ZUOTYPGR: { value: '', felder: 'FZGTYPGR', data_list: [] },
      ZUOSTRKZ: "",
      ZUOZONE: { value: '', felder: 'ZUOZONE', data_list: [] },
      ZUOVREIHE: "0",
      ZUOBREIHE: "0",
      ZUOVPLATZ: "0",
      ZUOBPLATZ: "0",
      ZUOUZONE: { value: '', felder: 'ZUOUZONE', data_list: [] },
      ZUOUVREIH: "0",
      ZUOUBREIH: "0",
      ZUOUVPLAT: "0",
      ZUOUBPLAT: "0",
      ZUOAENKZ: "",
      ZUOAENDA: "01.01.0001",
      ZUOUSER: "",
      ZUOPROGR: "",
      PARDATA: "",
      ZUOBEPKT_BEZEICHNUNG: "",
      ausschluss_list: []
    };
  }
  drop_zuordnung(event: CdkDragDrop<string[]>, parentZuordnung, groupedData: any) {

 

    if (event.previousIndex != event.currentIndex) {
      if (this.filterTextZuordnung.trim() != '') {
        this.alertService.addToast_Error(this.translate.instant("FEHLER"), this.translate.instant("REIHENFOLGE_KANN_BEI_FILTER_NICHT_VERAENDERT_WERDEN"));
        return;
      }

      this.platzzuordnungHasChanged = true;
    }


    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {


      let zuordnung_object = this.getNewPlatzzuordnungObject();
      let draggedItem: any = event.previousContainer.data[event.previousIndex];

      zuordnung_object.ZUOBEPKT.value = draggedItem.BPKBEPKT;
      zuordnung_object.ZUOBEPKT_BEZEICHNUNG = draggedItem.BPKBEZ35;
      zuordnung_object.ZUOGRUPP = parentZuordnung.ZUOGRUPP;
      zuordnung_object.ZUOSTRKZ = parentZuordnung.ZUOSTRKZ;

      this.openPlatzzuordnungDialog(true, zuordnung_object, groupedData, event, null);
    }
  }

  getListData(data) {
    if (Array.isArray(data) && data.length == 0) {
      return null;
    }

    return data;
  }


  getPlatzzuordnungData() {

    this.spinnerService.show();

    let params = new HttpParams();
    this.dataService
      .call("PlatzzuordnungVerwaltenView", "getPlatzzuordnungData", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {

          this.betriebspunkte = data.betriebspunkte;

          this.fixedPlatzzuordnungen = JSON.parse(JSON.stringify(data.platzzuordnungen));

          console.log(this.fixedPlatzzuordnungen);

          this.platzzuordnungen = data.platzzuordnungen;
          this.platzzuordnungHasChanged = false;

          this.platzzuordnungen.forEach((parent) => {
            if (parent.ZUOGRUPP) {
              const dynamicListId = 'list_' + parent.ZUOGRUPP;
              this.dynamicListIds.push(dynamicListId);
            }

          });

          this.applyZuordnungFilter();
          this.filterBetriebspunkte();

        }
      });
  }

  addAusschlusskriterien(platzzuordnung) {
    let ausschlusskriterien_obj = this.getNewAusschlusskriterienObject();
    this.openAusschlussDialog(true, platzzuordnung, ausschlusskriterien_obj)
  }

  speichereZuordnung() {

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("platzzuordnungen_json", JSON.stringify(this.platzzuordnungen));

    this.dataService
      .call("PlatzzuordnungVerwaltenView", "speicherePlatzzuordnung", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {

          if (data.hasOwnProperty("success")) {
            this.getPlatzzuordnungData();
            this.alertService.addToast_Success(this.translate.instant("PLATZZUORDNUNG"), this.translate.instant("PLATZZUORDNUNG_ERFOLGREICH_IM_SYSTEM_GESPEICHERT"));
          }

        }


      });
  }

  selectedZuordnung(platzzuordnung, groupedData, index) {

    let newZuordungObj = this.getNewPlatzzuordnungObject();

    const keys = Object.keys(newZuordungObj);

    keys.forEach(key => {

      if (typeof newZuordungObj[key] === 'object') {
        newZuordungObj[key].value = platzzuordnung[key];
      } else {
        newZuordungObj[key] = platzzuordnung[key];
      }
    });

    this.openPlatzzuordnungDialog(false, newZuordungObj, groupedData, null, index);
  }


  openPlatzzuordnungDialog(isNew: boolean, zuordnung_object: any, groupedData: any, event: any, selectedIndex: number) {


    let modus = isNew ? "NEW" : "EDIT";

    let random_id =
      "dialog-add-zuordnung" +
      //   this.currentFahrzeug.FZDREFNR +
      "_" +
      getRandomInt(1, 999999);

    let winbox = new WinBox(
      "VERWALTEN_PLATZZUORDNUNG",
      {
        x: "center",
        fullscreen: false,
        y: "center",
        // width: "75%",
        height: "70%",
        class: "winbox-primary no-full",

        onclose: () => {
          this.addzuordnung_array = this.addzuordnung_array.filter(function (
            obj
          ) {
            return obj.winbox_id !== random_id;
          });
        },
      }
    );

    this.addzuordnung_array.push({
      winbox: winbox,
      modus: modus,
      winbox_id: random_id,
      zuordnung_obj: zuordnung_object,
      groupedData: groupedData,
      dragEvent: event,
      selectedIndex: selectedIndex,
      form_submitted: false
    });

    setTimeout(() => {
      winbox.mount(document.getElementById(random_id));
    }, 50);
  }







  openAusschlussDialog(isNew: boolean, platzzuordnung: any, ausschluss_object: any) {


    let modus = isNew ? "NEW" : "EDIT";

    let random_id =
      "dialog-add-ausschluss" +
      //   this.currentFahrzeug.FZDREFNR +
      "_" +
      getRandomInt(1, 999999);

    let winbox = new WinBox(
      "VERWALTEN_AUSSCHLUSSKRITERIEN",
      {
        x: "center",
        fullscreen: false,
        y: "center",
        // width: "75%",
        height: "70%",
        class: "winbox-primary no-full",

        onclose: () => {
          this.addausschluss_array = this.addausschluss_array.filter(function (
            obj
          ) {
            return obj.winbox_id !== random_id;
          });
        },
      }
    );

    this.addausschluss_array.push({
      winbox: winbox,
      modus: modus,
      winbox_id: random_id,
      ausschluss_obj: ausschluss_object,
      platzzuordnung: platzzuordnung,
      form_submitted: false
    });


    setTimeout(() => {
      winbox.mount(document.getElementById(random_id));
    }, 50);
  }



  speichereZuordnungDialog(addzuordnung, form: any) {
    addzuordnung.form_submitted = true;

    if (!(form && form.valid)) {
      return;
    }


    if (addzuordnung.zuordnung_obj.ZUOUVREIH.toString().length > 4 ||
      addzuordnung.zuordnung_obj.ZUOUBREIH.toString().length > 4 ||
      addzuordnung.zuordnung_obj.ZUOVREIHE.toString().length > 4 ||
      addzuordnung.zuordnung_obj.ZUOBREIHE.toString().length > 4) {
      this.alertService.addToast_Error(this.translate.instant("FEHLER"), this.translate.instant("UEBERPRUEFEN_SIE_DIE_LAENGE_DER_REIHEN_UND_PLAETZE"));
      return;
    }

    let dragEvent = addzuordnung.dragEvent;

    if (dragEvent != null) {
      copyArrayItem(
        dragEvent.previousContainer.data,
        dragEvent.container.data,
        dragEvent.previousIndex,
        dragEvent.currentIndex
      );

      addzuordnung.selectedIndex = dragEvent.currentIndex;
    }

    let zuordnungObj = addzuordnung.zuordnung_obj;
    const keys = Object.keys(zuordnungObj);

    keys.forEach(key => {

      if (typeof zuordnungObj[key] === 'object' && !Array.isArray(zuordnungObj[key])) {
        zuordnungObj[key] = zuordnungObj[key].value;
      }
    });

    this.platzzuordnungen.forEach(zuordnung => {

      if (zuordnung.ZUOGRUPP == addzuordnung.zuordnung_obj.ZUOGRUPP) {
        zuordnung.groupedData[addzuordnung.selectedIndex] = zuordnungObj;
      }
    });

    this.applyZuordnungFilter();
    this.platzzuordnungHasChanged = true;

    if (addzuordnung.winbox != null) {
      addzuordnung.winbox.close();
    }
  }

  deleteZuordnung(selected_item, groupedData) {
    if (confirm("Wollen Sie die Zuordnung wirklich löschen? ")) {
      const index = groupedData.indexOf(selected_item);
      if (index !== -1) {
        groupedData.splice(index, 1);
        this.platzzuordnungHasChanged = true;
      }
    }
  }

  speichereAusschlussDialog(addausschluss, form) {

    let isOneFieldFilled = false;
    //  const originalAusschlussObj = { ...addausschluss.ausschluss_obj };

    let ausschlussObj = { ...addausschluss.ausschluss_obj };
    const keys = Object.keys(ausschlussObj);

    keys.forEach(key => {

      if (typeof ausschlussObj[key] === 'object') {
        ausschlussObj[key] = ausschlussObj[key].value;
      }

      if (ausschlussObj[key] != '') {
        isOneFieldFilled = true;
      }
    });


    if (!isOneFieldFilled) {
      //  ausschlussObj = originalAusschlussObj;
      this.alertService.addToast_Error(this.translate.instant("FEHLER"), this.translate.instant("EIN_FELD_MUSS_GEFUELLT_SEIN"));
      return;
    }

    addausschluss.platzzuordnung.ausschluss_list.push(ausschlussObj);
    this.platzzuordnungHasChanged = true;

    if (addausschluss.winbox != null) {
      addausschluss.winbox.close();
    }
  }

  deleteAusschluss(platzzuordnung, ausschluss) {
    const indexToDelete = platzzuordnung.ausschluss_list.indexOf(ausschluss);
    if (indexToDelete !== -1) {
      platzzuordnung.ausschluss_list.splice(indexToDelete, 1);
      this.platzzuordnungHasChanged = true;
    }

    if (platzzuordnung.ausschluss_list.length == 0) {
      platzzuordnung.isCollapsed = false;
    }
  }

  execute_f4_function(event: any, details_object: any, aktion: string, feld: any, callType: string) {

    // this.spinnerService.show();
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", "PL0100");
    params = params.append("felder", feld.felder);
     params = params.append("json", JSON.stringify(details_object));

     //  params = params.append("params", feld);
    if (event.filterText)
      //  params = params.append("filtertext", event.filterText.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
      params = params.append("filtertext", event.filterText);
    this.dataService.call('PL0100CView', 'executeAktionAufServerAll', params).subscribe((data) => {
      this.refresh_button_disable = false;
      if (data != null) {

        if (callType == 'onShow') {
          if (data.list.length > 100) {
            return;
          }
        }

        feld.data_list = data.list;

        let result = feld.data_list.filter(function (obj) {
          return obj.value == feld.value;
        });

        if (result.length == 0) {

          let splitted_val = feld.value.split('¦');
          let text_val = feld.value;

          if (splitted_val.length > 1) {
            text_val = "[" + splitted_val[0] + "] " + splitted_val[1];
          }

          if (text_val.length > 1) {
            const newItem = { text: text_val, value: feld.value };
            feld.data_list.push(newItem);
          }
        }

        console.log(data);
      }
    })
  }


/*
  @HostListener('document:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {

    if (event.key === 'Escape' && this.originalIndex !== null) {
    
      const originalItem = this.originalIndex.item; // Store the original item or its index
      this.originalIndex = null; // Reset originalIndex

      const parentZuordnungIndex = this.filteredPlatzzuordnungen.findIndex(item => {
        return item.groupedData.includes(originalItem);
      });


      if (parentZuordnungIndex >= 0) {
        const originalItemIndex = originalItem.index; // Use the stored original item index
        const targetIndex = this.filteredPlatzzuordnungen[parentZuordnungIndex].groupedData.indexOf(originalItem);

        if (targetIndex !== -1 && targetIndex !== originalItemIndex) { // Check if item position changed
      
          debugger;
        }
      }
    }
  }
  */




  startDrag(item: any, index: number) {
   // this.originalIndex = { item, index }; // Store the original item and its index
  }

  applyZuordnungFilter() {
    if (this.filterTextZuordnung.trim() == '') {
      this.filteredPlatzzuordnungen = this.platzzuordnungen;
      return;
    }

    this.filteredPlatzzuordnungen = this.platzzuordnungen.map(group => {
      const matchingGroup = { ...group, groupedData: [] };

      group.groupedData.forEach(obj => {
        for (const key in obj) {
          if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];

            if (key == "STEUERUNG_BEZEICHNUNG")
            {
               continue;
            }
            //alert(this.filterTextZuordnung);

            if (typeof value === 'string' && value.toLowerCase().includes(this.filterTextZuordnung.toLowerCase())) {
              matchingGroup.groupedData.push(obj);
              break;
            }
          }
        }
      });

      return matchingGroup;
    }).filter(group => group.groupedData.length > 0);


    setTimeout(() => {
      for (const group of this.filteredPlatzzuordnungen) {
        for (const rowData of group.groupedData) {
          const gruppe_id = "cont" + rowData.ZUOGRUPP;
          // Your logic here
          console.log(gruppe_id);
          const collapseDiv = document.getElementById(gruppe_id);
          if (collapseDiv) {
            if (!collapseDiv.classList.contains('show')) {
              collapseDiv.classList.add('show');
            }
          }
        }
      }

    }, 100);

  }

  filterBetriebspunkte() {
    if (this.filterTextBetriebspunkte.trim() == '') {
      this.filteredBetriebspunkte = this.betriebspunkte; // If no filter text, show all
    } else {
      this.filteredBetriebspunkte = this.betriebspunkte.filter(item =>
        item.BPKBEPKT.toLowerCase().includes(this.filterTextBetriebspunkte.toLowerCase()) ||
        item.BPKBEZ35.toLowerCase().includes(this.filterTextBetriebspunkte.toLowerCase())
      );
    }
  }

  /* collapseMenu(collapseId: string, dragElement : any) {
  
     if (this.isDragging)
     {
       const collapseDiv = document.getElementById(collapseId);
     if (collapseDiv) { // Ensure the element exists
 
       if (!collapseDiv.classList.contains('show')) {
        collapseDiv.classList.add('show');
       }
     }
     } 
   }
 
 */

   setHersteller(zuordnung_obj, typengruppeReference)
   {

    this.ngZone.run(() => {    
      
      zuordnung_obj.ZUOTYPGR.value = "";
      zuordnung_obj.ZUOTYPGR.data_list = [];
  });


//    typengruppeReference.instance.setVal(null);
//    typengruppeReference.instance.refresh();
//    typengruppeReference.instance.hide();
 
  }

   getObjectAsFelderArray(obj) {

    const result = {};
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        result[key] = obj[key];
      }
    }
    return [{ felder: Object.values(result) }];
  }
}


function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
