


import { TranslateService } from '@ngx-translate/core';
import { AppComponent } from './../../app.component';
import { HttpParams } from '@angular/common/http';
import { DataService } from './../../vsb-providers/data.service';
import { StorageService } from './../../vsb-providers/storage.service';
import { Router } from '@angular/router';
import { GlobalService } from './../../vsb-providers/global.service';

// import { Component, AfterViewInit, NgZone, ViewChild, ElementRef } from '@angular/core';
import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  ChangeDetectorRef,
  NgZone,
  ElementRef
} from '@angular/core';
import {
  MbscFormOptions,
  MbscCalendarOptions,
  MbscPopupOptions,
  MbscDatetimeOptions,
  MbscSelectOptions,
} from "@mobiscroll/angular";



import { FahrzeugstatusRenderer } from './fahrzeugstatus-renderer';
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';
import {
  RowNode,
  GetContextMenuItemsParams,
  MenuItemDef,
  GetRowIdFunc,
  GetRowIdParams,
  ICellRendererParams,
} from "ag-grid-community";
import { AlertService } from "../../vsb-providers/alert.service";

import { ScriptLoaderService } from "../../_services/script-loader.service";




import { isNumeric } from "rxjs/util/isNumeric";
import { DownloadPictureButtonRendererComponent } from "../fahrzeugauskunft/download.picture.button.renderer.component";
import { DownloadDocumentButtonRendererComponent } from "../fahrzeugauskunft/download.document.button.renderer.component";
import { timeStamp } from 'console';
import { AgGridColumn } from 'ag-grid-angular';
import { AES } from 'crypto-js';
























declare var $;

declare var moment;
declare const WinBox: any;

@Component({
  providers: [AppComponent],
  selector: '[app-header]',
  templateUrl: './app-header.component.html',
})
export class AppHeader implements OnInit {
  @ViewChild('fileInput') fileInput: ElementRef;

  multi: MbscFormOptions = {
    theme: "ios",
    themeVariant: "light",
    lang: "de",
    inputStyle: "box",
    labelStyle: "floating",
  };

  inset: MbscFormOptions = {
    theme: "ios",
    themeVariant: "light",
    lang: "de",
  };

  settings: MbscSelectOptions = {
    display: "center",
    filter: true,
  };

  optionsSelectFilter: MbscSelectOptions = {
    display: "bubble",
    filter: true,
  };

  optionsDateClearButton: MbscCalendarOptions = {
    buttons: ["set", "clear", "cancel"],
  };


  constructor(private _ngZone: NgZone, private translate: TranslateService, public storageService: StorageService, private router: Router, private dataService: DataService,
    public globalService: GlobalService, private appComponent: AppComponent, private cdr: ChangeDetectorRef, private alertService: AlertService) {



  }

  firma: string;

  MENU_ITEMS = [];

  berechtigungslevel = true;

  file: File | null = null;
  uploadFlag: string | null = null;


  // Fakturierung allgemein
  FAKTURIERUNG = "";
  fakturierungserviceistAktiv: boolean = false;
  fakturierungserviceisButtonDisabled: boolean = true;


  winbox1: any;
  winbox1_id: any;


  winbox2: any;
  winbox2_id: any;


  // Service
  vonDienstleistungOption: string | null = null; // Ausgewählte Option
  vDOptions: Array<{ text: string, value: string }> = [
    { text: 'Option 1', value: '1' },
    { text: 'Option 2', value: '2' },
    { text: 'Option 3', value: '3' }
  ];

  bisDienstleistungOption: string | null = null; // Ausgewählte Option
  bDOptions: Array<{ text: string, value: string }> = [
    { text: 'Option 1', value: '1' },
    { text: 'Option 2', value: '2' },
    { text: 'Option 3', value: '3' }
  ];

  service_RechnungsartOption: string | null = null; // Ausgewählte Option
  sROptions: Array<{ text: string, value: string }> = [
    { text: 'Option 1', value: '1' },
    { text: 'Option 2', value: '2' },
    { text: 'Option 3', value: '3' }
  ];

  vonRKNROption: string | null = null; // Ausgewählte Option
  vRKNROptions: Array<{ text: string, value: string }> = [
    { text: 'Option 1', value: '1' },
    { text: 'Option 2', value: '2' },
    { text: 'Option 3', value: '3' }
  ];

  bisRKNROption: string | null = null; // Ausgewählte Option
  bRKNROptions: Array<{ text: string, value: string }> = [
    { text: 'Option 1', value: '1' },
    { text: 'Option 2', value: '2' },
    { text: 'Option 3', value: '3' }
  ];

  feld5_model: string = "";
  monat_jahr_model: number;
  service_buchungsmonat_jahr_model = new Date();

  service_von_erledigt_datum_model = null;
  service_bis_erledigt_datum_model = null;
  service_rechnungsdatum_model = new Date();
  anzahl = "";
  dienstleistung = null;
  betrag: number = 0;
  konto_data = null
  kostenstelle_data = null;

  //headers = [this.translate.instant("ANZAHL") ,this.translate.instant("ANZAHL") ,this.translate.instant("ANZAHL") ,this.translate.instant("ANZAHL") ,this.translate.instant("ANZAHL") ];
  headers = [];
  // Dummy-Data für die Comboboxen
  /*   comboOptions = [
      { text: 'Option 1', value: '1' },
      { text: 'Option 2', value: '2' },
      { text: 'Option 3', value: '3' }
    ]; */

  // 4 Zeilen mit 5 Spalten
  // Datenmodell für die Zeilen
  rows = null;
  kopf_devis_value: null;
  kopf_mwst_value: null;
  kopf_devis_data: null;
  kopf_mwst_data: null;



  // Getter für die Bedingung im Template
  get showInputFields(): boolean {
  //  return true;
    let schow = this.vonRKNROption_value_model != null && this.vonRKNROption_value_model == this.bisRKNROption_value_model;

    if (!schow){
      this.resetRows();
    }

return schow;

    //  return this.vonRKNROption && this.bisRKNROption && this.vonRKNROption === this.bisRKNROption;
  }


  /*   // Lager
    absenderKundeOption: string | null = null; // Ausgewählte Option
    absenderKundeOptions: Array<{ text: string, value: string }> = [
      { text: 'Option 1', value: '1' },
      { text: 'Option 2', value: '2' },
      { text: 'Option 3', value: '3' }
    ];
  
    empfaengerKundeOption: string | null = null; // Ausgewählte Option
    empfaengerKundeOptions: Array<{ text: string, value: string }> = [
      { text: 'Option 1', value: '1' },
      { text: 'Option 2', value: '2' },
      { text: 'Option 3', value: '3' }
    ];
  
    herstellerOption: string | null = null; // Ausgewählte Option
    herstellerOptions: Array<{ text: string, value: string }> = [
      { text: 'Option 1', value: '1' },
      { text: 'Option 2', value: '2' },
      { text: 'Option 3', value: '3' }
    ];
  
    rechnungskundeOption: string | null = null; // Ausgewählte Option
    rechnungskundeOptions: Array<{ text: string, value: string }> = [
      { text: 'Option 1', value: '1' },
      { text: 'Option 2', value: '2' },
      { text: 'Option 3', value: '3' }
    ]; */

  //lagerSelectedOption: string = 'yes';





  // TRASH

  fzglist_changetermin_object = null;


  ngAfterViewInit() {


    this.headers = [this.translate.instant("ANZAHL"), this.translate.instant("DIENSLEISTUNG"), this.translate.instant("BETRAG"), this.translate.instant("KONTO"), this.translate.instant("KOSTENSTELLE")];

    if ($(".selectpicker").length > 0) {
      $('.selectpicker').selectpicker();
    }
    this.getFakturierung_Service_Lager()
   // this.globalService.REF01.berechtigungslevel == '1';
  }

  ngOnInit() {
    this.resetRows();
    this.checkBerechtigungen();
    if (this.sROptions && this.sROptions.length > 0) {
      this.service_RechnungsartOption = this.sROptions[0].value;
    }
  }


  probelauf_lager_value_model = null;
  probelauf_lager_value_name = "";
  bisRKNROption_value_model = null;
  vonRKNROption_value_model = null;
  neu_gebrauch_value_model = null;
  bisDienstleistungOption_value_model = null;
  vonDienstleistungOption_value_model = null;

  neu_gebraucht_kennzeichen_datum_data = null;
  service_RechnungsartOption_value_model = "11";
  service_RechnungsartOption_value_data = null;

  service_probelauf_value_model: boolean = true;

  lager_probelauf_value_model: boolean = true;

  lager_hersteller_value_model = null;
  lager_hersteller_data = null;


  lager_vonRKNROption_value_model = null;
  lager_bisRKNROption_value_model = null;
  lager_rechnungskunde_value_model = null;

  lager_rechnungsdatum_model = new Date();
  lagergeld_berechnung_bis_datum_model = new Date();
  lager_buchungsmonat_jahr_model = new Date();



resetRowsAlleFakturierungService(){

/*   this.probelauf_lager_value_model = null;
  this.probelauf_lager_value_name = "";
  this.bisRKNROption_value_model = null;
  this.vonRKNROption_value_model = null;
  this.neu_gebrauch_value_model = null;
  this.bisDienstleistungOption_value_model = null;
  this.vonDienstleistungOption_value_model = null;

  this.neu_gebraucht_kennzeichen_datum_data = null;
  this.service_RechnungsartOption_value_model = "11";
  this.service_RechnungsartOption_value_data = null;

  this.service_probelauf_value_model= true;

  this.lager_probelauf_value_model = true;

  this.lager_hersteller_value_model = null;
  this.lager_hersteller_data = null;


  this.lager_vonRKNROption_value_model = null;
  this.lager_bisRKNROption_value_model = null;
  this.lager_rechnungskunde_value_model = null;

  this.lager_rechnungsdatum_model = new Date();
  this.lagergeld_berechnung_bis_datum_model = new Date();
  this.lager_buchungsmonat_jahr_model = new Date(); */





this.bisRKNROption_value_model = null;
 this.vonRKNROption_value_model= null;
 this.neu_gebrauch_value_model= null;
 this.bisDienstleistungOption_value_model= null;
 this.vonDienstleistungOption_value_model= null;
 this.service_RechnungsartOption_value_model= null;
 this.service_probelauf_value_model = true;


 this.service_buchungsmonat_jahr_model= new Date();

 this.service_rechnungsdatum_model= new Date();
 this.service_bis_erledigt_datum_model= null;
 this.service_von_erledigt_datum_model= null;












 this.resetRows();
}

resetRowsAlleFakturierungLager(){


  
   this.lager_hersteller_value_model= null;

  this.lager_vonRKNROption_value_model= null;
 this.lager_bisRKNROption_value_model= null;
 this.lager_rechnungskunde_value_model = null;
 this.lager_probelauf_value_model =true;

 this.lager_rechnungsdatum_model = new Date();
 this.lagergeld_berechnung_bis_datum_model = new Date();
 this.lager_buchungsmonat_jahr_model = new Date();



  /*   this.probelauf_lager_value_model = null;
    this.probelauf_lager_value_name = "";
    this.bisRKNROption_value_model = null;
    this.vonRKNROption_value_model = null;
    this.neu_gebrauch_value_model = null;
    this.bisDienstleistungOption_value_model = null;
    this.vonDienstleistungOption_value_model = null;
  
    this.neu_gebraucht_kennzeichen_datum_data = null;
    this.service_RechnungsartOption_value_model = "11";
    this.service_RechnungsartOption_value_data = null;
  
    this.service_probelauf_value_model= true;
  
    this.lager_probelauf_value_model = true;
  
    this.lager_hersteller_value_model = null;
    this.lager_hersteller_data = null;
  
  
    this.lager_vonRKNROption_value_model = null;
    this.lager_bisRKNROption_value_model = null;
    this.lager_rechnungskunde_value_model = null;
  
    this.lager_rechnungsdatum_model = new Date();
    this.lagergeld_berechnung_bis_datum_model = new Date();
    this.lager_buchungsmonat_jahr_model = new Date(); */
  
  
  

  
  
  
  
  
  
  
  
  
  
  

  }
resetRows(){

this.kopf_mwst_value = null;
this.kopf_devis_value = null;


  this.rows = [
    {

      value1: null,
      value2: null,
      value3: null,
      value4: null,
      value5: null,

    },
    {
      value1: null,
      value2: null,
      value3: null,
      value4: null,
      value5: null,
    },
    {
      value1: null,
      value2: null,
      value3: null,
      value4: null,
      value5: null,
    },
    {
      value1: null,
      value2: null,
      value3: null,
      value4: null,
      value5: null,
    }
  ];

}




  public getFakturierung_Service_Lager() {

    let params = new HttpParams();


    this.dataService.call('FakturierungView', 'get_abrechnung_service_drowndown', params).subscribe((data) => {

      if (data == null) {
        return;
      }

      /*       console.log("data:");
            console.log(data); */
      //    alert(JSON.stringify(data))

      let listen = data.listen;




      /*           this.vonDienstleistungOption = null; // Ausgewählte Option
                this.bisDienstleistungOption = null; // Ausgewählte Option
                this.service_buchungsmonat_jahr_model = new Date();
                this.service_von_erledigt_datum_model = null;
                this.service_bis_erledigt_datum_model = null;
                this.service_rechnungsdatum_model = new Date(); */




      this.neu_gebraucht_kennzeichen_datum_data = listen.neu_geb;
      this.vonDienstleistungOption = listen.diensleistungen;
      this.service_RechnungsartOption_value_data = listen.rechnunsart;
      this.lager_hersteller_data = listen.hersteller;
      //alert(JSON.stringify(this.vonDienstleistungOption))

      this.bisDienstleistungOption = listen.diensleistungen;
      //this.probelauf = listen.probelauf;

      this.vonRKNROption = listen.kunden;
      this.bisRKNROption = listen.kunden;
      this.konto_data = listen.konto;
      this.kostenstelle_data = listen.kostenstelle;


      this.kopf_devis_data = listen.devis;
      this.kopf_mwst_data = listen.mwst;

      let count_menu_kopf: number = 0;




    }
    )
  }


  public drucken_service() {





    /* 
        if (this.service_von_erledigt_datum_model == null)
          {
      
            this.alertservice.addtoast_error("fehler",'das feld: '+this.translate.instant("von_erledigt_datum")+' ist pflichtfeld');
            return;
          }
    
            if (this.service_bis_erledigt_datum_model == null)
              {
          
                this.alertservice.addtoast_error("fehler",'das feld: '+this.translate.instant("bis_erledigt_datum")+' ist pflichtfeld');
                return;
              } */

    /*                 if (this.lager_vonRKNROption_value_model == null   && this.lager_bisRKNROption_value_model == null) {
    
                      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("LEAABSKD") + ' oder das Feld: '+ this.translate.instant("LEAEMPKD")  +'  ist Pflichtfeld');
           
                      this.changeColor(document.getElementById('DRUCKEN_button_service'));
                     
                      return;
                    } */



    if (!this.isAlphabeticallyBeforeOrEqual(this.vonRKNROption_value_model, this.bisRKNROption_value_model)) {


      this.alertService.addToast_Error("VON Wert darf nicht groesser sein als BIS Wert !", 'VON Feld: ' + this.translate.instant("SERVICE_VON_RKNR") +' BIS Feld: ' + this.translate.instant("SERVICE_BIS_RKNR") );
      this.changeColor(document.getElementById('DRUCKEN_button_service'), "red", null);
      return;


    }


    if (!this.isAlphabeticallyBeforeOrEqual(this.vonDienstleistungOption_value_model, this.bisDienstleistungOption_value_model)) {


      this.alertService.addToast_Error("VON Wert darf nicht groesser sein als BIS Wert !", 'VON Feld: ' + this.translate.instant("SERVICE_VON_DIENSTLEISTUNG") +' BIS Feld: ' + this.translate.instant("SERVICE_BIS_DIENSTLEISTUNG") );
      this.changeColor(document.getElementById('DRUCKEN_button_service'), "red", null);
      return;


    }



    if (this.service_rechnungsdatum_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("SERVICE_RECHNUGSDATUM") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_service'), "red", null);
      return;
    }
    if (this.service_buchungsmonat_jahr_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("SERVICE_BUCHUNGSMONAT_JAHR") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_service'), "red", null);
      return;
    }
    if (this.service_RechnungsartOption_value_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: Rechnungsart ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_service'), "red", null);
      return;
    }


    let params = new HttpParams();

    params = params.append("PBKDNR", this.bisRKNROption_value_model);
    params = params.append("PVKDNR", this.vonRKNROption_value_model);
    params = params.append("PNEUKZ", this.neu_gebrauch_value_model);
    params = params.append("PBOPTIO", this.bisDienstleistungOption_value_model);
    params = params.append("PVOPTIO", this.vonDienstleistungOption_value_model);
    params = params.append("PRECKZ", this.service_RechnungsartOption_value_model);
    params = params.append("PPROBE", this.service_probelauf_value_model ? "1" : "0");


    params = params.append("PBUJAH", moment(this.service_buchungsmonat_jahr_model).format("YYYY"));
    params = params.append("PBUMON", moment(this.service_buchungsmonat_jahr_model).format("MM"));
    params = params.append("PRGDAT", moment(this.service_rechnungsdatum_model).format("YYYYMMDD"));
    params = params.append("PBDATU", moment(this.service_bis_erledigt_datum_model).format("YYYYMMDD"));
    params = params.append("PVDATU", moment(this.service_von_erledigt_datum_model).format("YYYYMMDD"));

    params = params.append("ROWS", JSON.stringify(this.rows));
    params = params.append("DEVIS", this.kopf_devis_value);
    params = params.append("MWST", this.kopf_mwst_value);



    this.dataService.call('FakturierungView', 'execute_abrechnung_service', params).subscribe((data) => {

      if (data != null) {


        if (data.error != "") {
          this.alertService.addToast_Error("Fehler", data.error);

        } else {
          this.alertService.addToast_Success("Success", this.translate.instant("AUFTRAG_GESENDET") );
          this.changeColor(document.getElementById('DRUCKEN_button_lager'), "#0f260f", "fakturierungServiceId");
        }


      }
    })






  }
  public drucken_lager() {


    if (this.lager_hersteller_value_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("HERSTELLER") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_lager'), "red", null);
      return;
    }



    if (this.lager_vonRKNROption_value_model == null && this.lager_bisRKNROption_value_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("LEAABSKD") + ' oder das Feld: ' + this.translate.instant("LEAEMPKD") + '  ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_lager'), "red", null);
      return;
    }












    if (this.lager_buchungsmonat_jahr_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("SERVICE_BUCHUNGSMONAT_JAHR") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_lager'), "red", null);
      return;
    }

    if (this.lager_rechnungsdatum_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("RECHNUNGSDATUM") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_lager'), "red", null);
      return;
    }


    if (this.lagergeld_berechnung_bis_datum_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("LAGERGELD_BERECHNUNG_BIS_DATUM") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_lager'), "red", null);
      return;
    }

    if (this.lager_rechnungskunde_value_model == null) {

      this.alertService.addToast_Error("Fehler", 'Das Feld: ' + this.translate.instant("RECHNUNGSKUNDE") + ' ist Pflichtfeld');
      this.changeColor(document.getElementById('DRUCKEN_button_lager'), "red", null);
      return;
    }

    let params = new HttpParams();


    params = params.append("PSELHE", this.lager_hersteller_value_model);

    params = params.append("PSELAK", this.lager_vonRKNROption_value_model);
    params = params.append("PSELEK", this.lager_bisRKNROption_value_model);
    params = params.append("PREKDN", this.lager_rechnungskunde_value_model);
    params = params.append("PPROBE", this.lager_probelauf_value_model ? "1" : "0");



    params = params.append("PABRBD", moment(this.lagergeld_berechnung_bis_datum_model).format("YYYY-MM-DD"));
    params = params.append("PBUJAH", moment(this.lager_buchungsmonat_jahr_model).format("YYYY"));
    params = params.append("PBUMON", moment(this.lager_buchungsmonat_jahr_model).format("MM"));
    params = params.append("PRGDAT", moment(this.lager_rechnungsdatum_model).format("YYYY-MM-DD"));
    /*     params = params.append("PBDATU", moment(this.service_bis_erledigt_datum_model).format("YYYYMMDD"));
        params = params.append("PVDATU", moment(this.service_von_erledigt_datum_model).format("YYYYMMDD")); */




    this.dataService.call('FakturierungView', 'execute_abrechnung_lager', params).subscribe((data) => {

      if (data != null) {


        if (data.error != "") {
          this.alertService.addToast_Error("Fehler", data.error);









        } else {
          this.changeColor(document.getElementById('DRUCKEN_button_lager'), "#0f260f", "fakturierungLagerId");
        }


      }
    })






  }
  public checkBerechtigungen() {

    let params = new HttpParams();
    params = params.append("prg", "62");
    params = params.append("mod", "0");

    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data == null) {
        return;
      }

      console.log("Data:");
      console.log(data);

      let values = data.value.split(",");
      let count_menu_kopf: number = 0;

      for (let menu of this.globalService.MENU_ITEMS) {
        menu.hidden = false;

        count_menu_kopf++;
        let gefunden = false;

        for (let children of menu.children) {
          children.hidden = true;

          for (let item of values) {
            if (children.id == item || children.id == '38') {
              gefunden = true;
              children.hidden = this.checkBenutzerBerechtigungProgramm(children.id);
            }  
            else if (children.id == "KONFIGURATOR" && (this.globalService.REF01.login_benutzerid.startsWith('VSB') )) {

             //   alert(this.globalService.REF01.login_benutzerid );


              gefunden = true;
              children.hidden = false;
            }
          }
        }

        if (menu.children.length == 0) {
          menu.hidden = this.checkBenutzerBerechtigungProgramm(menu.id);
        }

        if (!gefunden && menu.children.length > 0) {
          menu.hidden = true;
        }
      }

      this.MENU_ITEMS = this.globalService.MENU_ITEMS;

    }
    )
  }


  public checkBerechtigungen_alt() {
    let params = new HttpParams();
    params = params.append("prg", "62");
    params = params.append("mod", "0");

    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data == null) {
        return;
      }

      let values = data.value.split(",");
      let count_menu_kopf: number = 0;

      for (let menu of this.globalService.MENU_ITEMS) {
        menu.hidden = false;

        count_menu_kopf++;
        let gefunden = false;
        for (let children of menu.children) {
          children.hidden = false;

          for (let item of values) {
            if (children.id == item || children.id == '63' || children.id == '3') {
              gefunden = false;
              this.checkBenutzerBerechtigungProgramm(children);
            } else if (children.id == "KONFIGURATOR" || children.id == "STAMMDATEN" && this.globalService.REF01.berechtigungslevel < "2") {
              gefunden = true;
              children.hidden = false;
            }
          }
        }
        if (count_menu_kopf == 1) {
          continue;
        }
        if (!gefunden) {
          menu.hidden = true;
        }
      }

      this.MENU_ITEMS = this.globalService.MENU_ITEMS;

    }
    )
  }


  private checkBenutzerBerechtigungProgramm(programm_id) {

    let REF = this.globalService.REF01;


    if (REF.projektprogrammautorisierung != null) {
      for (let program of REF.projektprogrammautorisierung) {
        if (programm_id == program) {
          return false;
        }
      }
    }
    return true;
  }

  public checkRoutingBerechtigung(gs: GlobalService, url: String, REF: any, MENU_ITEMS: any) {

    this.MENU_ITEMS = MENU_ITEMS;

    if (REF.projektprogrammautorisierung == null) {

      return true;

    }

    if (url == "/index" || url == "/platztool") {
      return true;
    }

    if (REF.berechtigungslevel < "2") {

      if (url == "/permission") {
      } else {
      }
      return true;
    }

    for (let menu of this.MENU_ITEMS) {

      if (menu.children.length == 0) {
        for (let item of REF.projektprogrammautorisierung) {
          if (menu.id == item) {
            return true;
          }
        }
        return false;
      }

      for (let children of menu.children) {
        if (children.url == url) {
          let this_child_id = children.id;
          for (let item of REF.projektprogrammautorisierung) {
            if (this_child_id == item) {
              return true;
            }
          }
        }
      }
    }

    if (REF.berechtigungslevel < "2") {
      if (url == "/permission") {
        return true;
      }

      if (url == "/usermanagement") {
        return true;
      }
    }

    return false;
  }

  getUserActivities() {

    this.globalService.user_activities = null;

    let params = new HttpParams();
    this.dataService.call('GlobalView', 'getStatus_List', params).subscribe((data) => {

      if (data != null) {

        this.globalService.user_activities = data;
        //		alert(JSON.stringify(this.status_list));
      }
    })

  }



  logout() {
    //this.globalService.deleteToken();
    this.globalService.REF01.system_ip = "";
    this.router.navigate(['/login']);

  }

  navToServicePage() {
    this.router.navigate(['/service']);
  }

  navToLagerPage() {
    this.router.navigate(['/lager']);
  }

  openFileDialog(flagValue: string) {
    this.uploadFlag = flagValue;
    this.fileInput.nativeElement.click();
  }

  // Methode wird aufgerufen, wenn eine Datei ausgewählt wurde
  onFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    const selectedFile = target.files && target.files[0];

    if (selectedFile) {
      if (selectedFile.name.toLowerCase().includes(this.uploadFlag.toLowerCase())) {
        this.file = selectedFile; // Die Datei wird der Property `file` zugewiesen
        this.alertService.addToast_Success('Datei ausgewählt', this.file.name);
        this.uploadFile();
      }
      else {
        this.alertService.addToast_Error("Fehler", 'Die ausgewählte Datei ist keine ' + this.uploadFlag + " Datei!");
      }
    } else {
      this.alertService.addToast_Error("Fehler", 'Keine Datei ausgewählt');
    }

    target.value = '';
  }

  uploadFile() {
    // Überprüfen, ob eine Datei zum Hochladen ausgewählt wurde
    if (!this.file) {
      this.alertService.addToast_Warning("Warnung", "Bitte wählen Sie eine Datei aus.");
      return;
    }


    // CSV in JSON konvertieren und dann die Anfrage durchführen
    this.convertCsvToJson(this.file).then((jsonData) => {
      let params = new HttpParams().set('csv', JSON.stringify(jsonData)).set('flag', this.uploadFlag);

      this.file = null;
      this.uploadFlag = null;

      // Schematisch an den getUserActivities-Aufruf angepasst
      this.dataService.call('GlobalView', 'uploadCsv', params).subscribe((data) => {

        console.log(data);


        if (data != "") {

          // Erfolgreiche Antwort weiterverarbeiten
          this.alertService.addToast_Success("Upload erfolgreich", "Die Datei wurde hochgeladen!");
        }
      }, (error) => {
        this.alertService.addToast_Error('Fehler beim Hochladen', error);

      });
    }).catch((error) => {
      this.alertService.addToast_Error('Fehler beim Konvertieren der CSV-Datei', error);
    });
  }

  convertCsvToJson(file: File): Promise<any> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const csv = e.target.result;

        // CSV in JSON umwandeln
        const lines = csv.split('\n');
        const headers = lines[0].split(',');

        const jsonData = lines.slice(1).map(line => {
          const data = line.split(',');
          const obj: any = {};
          headers.forEach((header, index) => {
            obj[header.trim()] = data[index] ? data[index].trim() : null;
          });
          return obj;
        });

        resolve(jsonData);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  }
  private isClosing1: boolean = false;
  getFacturierungService() {

    let params = new HttpParams();
    // params = params.append("FZDMANDA", this.fzglist_changetermin_object.FZDMANDA);
    // params = params.append("FZDFIRMA", this.fzglist_changetermin_object.FZDFIRMA);
    // params = params.append("modus", this.fzglist_changetermin_object.modus);

    // let termindatum = moment(this.fzglist_changetermin_object.TERMINDATUM);

    // params = params.append("termindatum", termindatum.format("YYYYMMDD"));
    // params = params.append("terminzeit", termindatum.format("hh:mm:ss"));



    // this.dataService
    //   .call("PlatztoolView", "getTerminFzgListPopUp", params)
    //   .subscribe((data) => {
    //  this.spinnerService.hide();

    //  if (data != null) {

    if (true) {



      let elementId = document.getElementById("fakturierungServiceId");

      elementId.style.display = "";

      // Initialisiere die Werte
      this.vonRKNROption = null;
      this.bisRKNROption = null;
      this.anzahl = "";

      // Erzwinge die Aktualisierung
      this.cdr.detectChanges();

      this.winbox1 = new WinBox("Fakturierung", {

        id:"fakturierungServiceId",
        x: "center",
        fullscreen: false,
        y: "center",
        width: "40%",
        height: "750px",
        class: "winbox-primary no-full",
        mount: elementId, // .cloneNode(true)
        onclose: () => {
          elementId.style.display = "none";
          this.resetRowsAlleFakturierungService();

/*           if (this.isClosing1) return; // Prevent recursion
          this.isClosing1 = true;
        
          this.winbox1.close();
        
          this.isClosing1 = false;
 */
       
         // this.closeWinbox
          /*           this.vonDienstleistungOption = null; // Ausgewählte Option
                    this.bisDienstleistungOption = null; // Ausgewählte Option
                    this.service_buchungsmonat_jahr_model = new Date();
                    this.service_von_erledigt_datum_model = null;
                    this.service_bis_erledigt_datum_model = null;
                    this.service_rechnungsdatum_model = new Date(); */
          //        this.  resetRowsAlleFakturierung();
       //   elementId.style.display = "none";
        },
      });
    }

    //   }
    //    });
  }


  isAlphabeticallyBeforeOrEqual(str1, str2) {

    if (str1 == null)
      str1 = "";
    if (str2 == null)
      str2 = "";

    return str1.localeCompare(str2) <= 0;
  }

  getFacturierungLager() {

    let params = new HttpParams();
    // params = params.append("FZDMANDA", this.fzglist_changetermin_object.FZDMANDA);
    // params = params.append("FZDFIRMA", this.fzglist_changetermin_object.FZDFIRMA);
    // params = params.append("modus", this.fzglist_changetermin_object.modus);

    // let termindatum = moment(this.fzglist_changetermin_object.TERMINDATUM);

    // params = params.append("termindatum", termindatum.format("YYYYMMDD"));
    // params = params.append("terminzeit", termindatum.format("hh:mm:ss"));



    // this.dataService
    //   .call("PlatztoolView", "getTerminFzgListPopUp", params)
    //   .subscribe((data) => {
    //  this.spinnerService.hide();

    //  if (data != null) {

    if (true) {



      let elementId = document.getElementById("fakturierungLagerId");

      elementId.style.display = "";

      this.winbox2 = new WinBox("Fakturierung", {
        x: "center",
        fullscreen: false,
        y: "center",
        width: "35%",
        height: "65%",
        class: "winbox-primary no-full",
        mount: elementId, // .cloneNode(true)
        onclose: () => {

          elementId.style.display = "none";
          this.resetRowsAlleFakturierungLager();
        },
      });
    }

    //   }
    //    });
  }

  setWinboxTitleFzgList(object, grid, text) {
    object.anzahl_fahrzeuge = grid.api.getDisplayedRowCount();

    setTimeout(() => {
      object.winbox.setTitle(grid.api.getDisplayedRowCount() + " " + text);
    }, 50);
  }

/*   closeWinbox() {
    this.winbox.close();
  } */

  changeColor(button, wechselZuFarbe, ElementByIdZuSchliesseOderNull) {

    var originalColor = button.style.backgroundColor;

    // Cambiar el color a rojo
    button.style.transition = 'background-color 2s';
    button.style.backgroundColor = wechselZuFarbe;

    // Volver al color original después de 2 segundos (2000 milisegundos)
    setTimeout(function () {
      button.style.backgroundColor = originalColor;
    }, 2000);

    if (ElementByIdZuSchliesseOderNull == null)
      return;

/*     setTimeout(function () {
      let elementId2 = document.getElementById(ElementByIdZuSchliesseOderNull);
      elementId2.style.display = "none";

      let test = elementId2.parentElement.parentElement.getAttribute("Id");
      if (test != null && test.startsWith("winbox-"))
        elementId2.parentElement.parentElement.style.display = "none";

    }, 2500); */



  }
}
