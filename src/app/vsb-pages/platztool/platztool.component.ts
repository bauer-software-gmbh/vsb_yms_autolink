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
import { HttpParams } from "@angular/common/http";
import { ScriptLoaderService } from "../../_services/script-loader.service";
import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  ChangeDetectorRef,
} from "@angular/core";
import { DataService } from "../../vsb-providers/data.service";
import { GlobalService } from "../../vsb-providers/global.service";
import { TranslateService } from "@ngx-translate/core";

import {
  MbscFormOptions,
  MbscCalendarOptions,
  MbscPopupOptions,
  MbscDatetimeOptions,
  MbscSelectOptions,
} from "@mobiscroll/angular";
import { isNumeric } from "rxjs/util/isNumeric";
import { DownloadPictureButtonRendererComponent } from "../fahrzeugauskunft/download.picture.button.renderer.component";
import { DownloadDocumentButtonRendererComponent } from "../fahrzeugauskunft/download.document.button.renderer.component";
import { timeStamp } from 'console';
import { AgGridColumn } from 'ag-grid-angular';
import { AES } from 'crypto-js';
import { AppSettings } from 'src/app/vsb-providers/app.settings';
import { AlertType } from 'src/app/vsb-components/AlertComponent/alert';

declare var $;
declare var moment;
declare const WinBox: any;


@Component({
  selector: "app-platztool",
  templateUrl: "./platztool.component.html",
})
export class PlatztoolComponent implements OnInit {
  @ViewChild("haupttabelleGrid") haupttabelleGrid;
  @ViewChild("sperrenGrid") sperrenGrid;
  @ViewChild("addServiceFzgListGrid") addServiceFzgListGrid;
  @ViewChild("addSperreFzgListGrid") addSperreFzgListGrid;
  @ViewChild("changeTerminFzgListGrid") changeTerminFzgListGrid;
  @ViewChild("changeAddressFzgListGrid") changeAddressFzgListGrid;
  @ViewChild("addLagerFzgListGrid") addLagerFzgListGrid;
  @ViewChild("lagerGrid") lagerGrid;
  @ViewChild("platzverlaufGrid") platzverlaufGrid;
  @ViewChild("ausstattungGrid") ausstattungGrid;
  @ViewChild("betriebspunkteGrid") betriebspunkteGrid;
  @ViewChild("fahrzeugstatusGrid") fahrzeugstatusGrid;
  @ViewChild("damagesGrid") damagesGrid;
  @ViewChild("picturesGrid") picturesGrid;
  @ViewChild("documentsGrid") documentsGrid;
  @ViewChild("servicesGrid") servicesGrid;
  @ViewChild("servicepaketeGrid") servicepaketeGrid;
  @ViewChild("viewLagerAusgangssdatum") viewLagerAusgangssdatum;

  settingsPopup: MbscPopupOptions = {
    display: "center",
    closeOnOverlayTap: false,
    buttons: ["set"],
  };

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

  haupt_tabelle_aktion = "platz";
  service_tabelle_aktion = "aktiv";
  lager_tabelle_aktion = "aktiv";

  tooltipShowDelay = 0;
  addservice_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    dienstleistung: any;
    list_kundendienstleistungen: any;
    services_kunden: any;
    modus: string;
  }[] = [];
  addpaket_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    paket: any;
    fahrzeug: any;
    list_pakete: any;
    pakete_kunden: any;
    modus: string;
  }[] = [];
  adressen_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    popup_instance: any;
    popup_dienstleistungen: null;
    popup_dienstleistungen_selected: "";
    adressdaten: any;
  }[] = [];

  fzgumbuchen_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    modus: string,
    fzg_info: any;
    zone_list: any[];
    reihe_list: any[];
    platz_list: any[];
  }[] = [];

  fzgadd_array: {
    object: any;
    winbox: any;
    winbox_id: any;
    popup_instance: any;
    popup_dienstleistungen: null;
    popup_dienstleistungen_selected: "";
    adressdaten: any;
  }[] = [];


  details_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    title: string;
    tabs: any;
    beschreibung: string,
    winbox: any;
    winbox_id: any;
    object: any;
    keyAllFelderList: any;
    hatZweiOderMehrTabs: any;
    key_display: any;
    aktion: string;
    dialog_callback: any;

  }[] = [];
  addlager_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    lager: any;
    list_lagerdienstleistungen: any;
    lager_kunden: any;
    lager_rechnungskunden: any;
    aktive_lagerkunden: any;
    modus: string;
  }[] = [];
  addsperre_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    sperre: any;
    modus: string;
    list_sperrcodes: any[];
  }[] = [];

  addsausstattung_array: {
    FZDMANDA: string;
    FZDFIRMA: string;
    FZDREFNR: string;
    winbox: any;
    winbox_id: any;
    sperre: any;
    modus: string;
    list_sperrcodes: any;
  }[] = [];


  fzg_add_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    FZDMANDA: "",
    FZDFIRMA: "",
    lock_footer: false,
    list_dienstleistungen: Array(),
    adressdaten: {}
  };


  fzglist_addservice_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    anzahl_fahrzeuge: 0,
    modus: "0",
    FZDMANDA: "",
    FZDFIRMA: "",
    vehicles_string: "",
    lock_footer: false,
    vehicles_array: Array(),
    list_dienstleistungen: Array(),
    services_kunden: Array(),
    rechnungskennzeichen: Array(),
    dienstleistung: this.getNewDienstleistungObject(),
  };
  fzglist_addlager_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    anzahl_fahrzeuge: 0,
    lager_betriebspunkte: null,
    lager_mindatum_lagereingangsdatum: new Date(),
    lager_mindatum_lagerausgangsdatum: new Date(),
    lager_maxdatum_lagereingangsdatum: new Date(),
    lager_maxdatum_lagerausgangsdatum: new Date(),
    modus: "0",
    FZDMANDA: "",
    FZDFIRMA: "",
    vehicles_string: "",
    lock_footer: false,
    vehicles_array: Array(),
    list_lagerdienstleistungen: null,
    lager_kunden: null,
    rechnungskennzeichen: Array(),
    lager: this.getNewLagerObject(),
  };

  fzglist_addsperre_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    anzahl_fahrzeuge: 0,
    modus: "0",
    FZDMANDA: "",
    FZDFIRMA: "",
    vehicles_string: "",
    lock_footer: false,
    vehicles_array: Array(),
    list_sperrcodes: null,
    sperre: this.getNewSperreObject(),
  };

  fzglist_changetermin_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    anzahl_fahrzeuge: 0,
    modus: "0",
    FZDMANDA: "",
    FZDFIRMA: "",
    TERMINDATUM: new Date(),
    vehicles_string: "",
    lock_footer: false,
    vehicles_array: Array(),
  };

  fzglist_changeaddress_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    anzahl_fahrzeuge: 0,
    modus: "0",
    FZDMANDA: "",
    FZDFIRMA: "",
    FZDREFNR: "",
    TERMINDATUM: new Date(),
    vehicles_string: "",
    lock_footer: false,
    adressdaten: this.getEmptyAdressdaten(),
    vehicles_array: Array(),
  };

  fzglist_downloadSchadensreport_object = {
    winbox: null,
    active: false,
    firstRequest: true,
    anzahl_fahrzeuge: 0,
    modus: "0",
    FZDMANDA: "",
    FZDFIRMA: "",
    FZDREFNR: "",
    SCHADEN: null,
    TERMINDATUM: new Date(),
    vehicles_string: "",
    lock_footer: false,
    adressdaten: this.getEmptyAdressdaten(),
    vehicles_array: Array(),
  };


  tabGrid_localeText;
  addBtn: HTMLButtonElement;
  addService_firstRequest = true;
  addLager_firstRequest = true;

  lager_mindatum_lagerausgangsdatum: Date = new Date();
  lager_mindatum_lagereingangsdatum: Date = new Date();

  lager_maxdatum_lagerausgangsdatum: Date = new Date();
  lager_maxdatum_lagereingangsdatum: Date = new Date();

  lager_standard_lagerbetriebspunkt = "";
  lager_standard_lagerdienstleistung = "";

  pakete_rechnungskennzeichen: any;

  services_betriebspunkte: any;
  services_rechnungskennzeichen: any;
  services_kraftstoffarten: any;

  lager_betriebspunkte: any;
  lager_rechnungskunden: any;

  selectSettings: MbscSelectOptions = {
    display: "center",
    filter: true,
  };

  externalSettings: MbscDatetimeOptions = {
    showOnTap: false,
    showOnFocus: false,
  };

  services_contextMenuItems: any;
  lager_contextMenuItems: any;
  haupttabelle_contextMenuItems: any;
  haupttabelle_rowClassRules: any;
  druckmenuElemente: any;

/*   @HostListener("window:resize", ["$event"])
  onResize(event) {
    this.haupttabelleGrid.api.sizeColumnsToFit();

    if (this.status_list.length > 0) {
      setTimeout(() => {
        $(".scroller").each(function () {
          $(this).slimScroll({
            height: $(".ibox-dynamic-column-height").height() - 100 + "px",
            color: $(this).attr("data-color") || "#71808f",
            railOpacity: "0.9",
            size: "4px",
          });
        });
      }, 200);
    }
  } */

  public getRowId: GetRowIdFunc = (params: GetRowIdParams) => {
    return params.data.FZDREFNR;
  };

  rowGroupPanelShow;
  haupttabelle_defaultColDef;
  serviceGrid_defaultColDef;
  servicepaketeGrid_defaultColDef;
  lagerGrid_defaultColDef;
  sperrenGrid_defaultColDef;

  haupttabelle_columnTypes;
  servicepakete_contextMenuItems;
  hauptTabs_berechtigung: any;
  hauptTabs_speichern_berechtigung: any;
  hauptTabs_bearbeiten_berechtigung;
  readonly hauptTabs_ServicesPaket = 0;
  haupttabelle_selectedRow = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  // schadenfoto_modal = {'pictureUrl' : null,  'fileName' : '', 'FSZBEREI' : '', 'FSZPOS': '', 'SCHBEZEI' : ''};
  // zusatzbild_modal = {'pictureUrl': null, 'fileName' : '', 'HAPHAENR' : null,  'HAPSAART' : '', 'PARTEXT' : ''};

  schadenfoto_modal = {
    pictureUrl: [],
    fileName: "",
    FSZBEREI: "",
    FSZPOS: "",
    SCHBEZEI: "",
    init: null,
    images: null,
    ueberSchriftArray: [],
    heading: "",
  };
  zusatzbild_modal = {
    pictureUrl: null,
    fileName: "",
    HAPHAENR: null,
    HAPSAART: "",
    PARTEXT: "",
    init: null,
  };

  referenznummer_tabheader = "";
  haupttabelle_anzahl_auftraege = "-";
  haupttabelle_columnDefs;
  haupttabelle_rowData: any[];
  haupttabelle_rowSelection;
  selectedTab = 0;
  selectedTab_pill = "tab_service";
  servicepakete_selectedRow: any;
  servicepakete_gridApi;
  servicepakete_gridColumnApi;
  servicepakete_columnDefs;
  servicepakete_rowData: any[];
  services_rowClassRules;
  servicepakete_rowClassRules;
  servicepakete_rowSelection;
  services_selectedRow: any;
  services_gridApi;
  services_gridColumnApi;
  services_columnDefs;
  services_rowData: any[];
  services_rowSelection;
  services_autoGroupColumnDef;
  services_groupDefaultExpanded = -1;
  sperren_selectedRow: any;
  sperren_contextMenuItems;
  sperren_rowClassRules;
  sperren_gridApi;
  sperren_gridColumnApi;
  sperren_columnDefs;
  sperren_rowData: any[];
  sperren_rowSelection;

  addServiceFzgListGrid_defaultColDef;
  addServiceFzgListGrid_selectedRow: any;
  addServiceFzgListGrid_contextMenuItems;
  addServiceFzgListGrid_rowClassRules;
  addServiceFzgListGrid_gridApi;
  addServiceFzgListGrid_gridColumnApi;
  addServiceFzgListGrid_columnDefs;
  addServiceFzgListGrid_rowData: any[];
  addServiceFzgListGrid_rowSelection;

  addLagerFzgListGrid_defaultColDef;
  addLagerFzgListGrid_selectedRow: any;
  addLagerFzgListGrid_contextMenuItems;
  addLagerFzgListGrid_rowClassRules;
  addLagerFzgListGrid_gridApi;
  addLagerFzgListGrid_gridColumnApi;
  addLagerFzgListGrid_columnDefs;
  addLagerFzgListGrid_rowData: any[];
  addLagerFzgListGrid_rowSelection;

  addSperreFzgListGrid_defaultColDef;
  addSperreFzgListGrid_selectedRow: any;
  addSperreFzgListGrid_contextMenuItems;
  addSperreFzgListGrid_rowClassRules;
  addSperreFzgListGrid_gridApi;
  addSperreFzgListGrid_gridColumnApi;
  addSperreFzgListGrid_columnDefs;
  addSperreFzgListGrid_rowData: any[];
  addSperreFzgListGrid_rowSelection;


  changeTerminFzgListGrid_defaultColDef;
  changeTerminFzgListGrid_selectedRow: any;
  changeTerminFzgListGrid_contextMenuItems;
  changeTerminFzgListGrid_rowClassRules;
  changeTerminFzgListGrid_gridApi;
  changeTerminFzgListGrid_gridColumnApi;
  changeTerminFzgListGrid_columnDefs;
  changeTerminFzgListGrid_rowData: any[];
  changeTerminFzgListGrid_rowSelection;


  changeAddressFzgListGrid_defaultColDef;
  changeAddressFzgListGrid_selectedRow: any;
  changeAddressFzgListGrid_contextMenuItems;
  changeAddressFzgListGrid_rowClassRules;
  changeAddressFzgListGrid_gridApi;
  changeAddressFzgListGrid_gridColumnApi;
  changeAddressFzgListGrid_columnDefs;
  changeAddressFzgListGrid_rowData: any[];
  changeAddressFzgListGrid_rowSelection;

  rerender = false;
  lager_rowClassRules;
  lager_selectedRow: any;
  lager_gridApi;
  lager_gridColumnApi;
  lager_columnDefs;
  lager_rowData: any[];
  lager_rowSelection;
  lager_localeText: any;
  lager_autoGroupColumnDef;
  lager_groupDefaultExpanded = -1;

  platzverlauf_contextMenuItems;
  platzverlauf_rowClassRules;
  platzverlauf_selectedRow: any;
  platzverlauf_gridApi;
  platzverlauf_gridColumnApi;
  platzverlauf_columnDefs;
  platzverlauf_rowData: any[];
  fahrzeugstati_rowData: any[];


  platzverlauf_rowSelection;
  platzverlauf_localeText: any;
  platzverlauf_autoGroupColumnDef;
  platzverlauf_groupDefaultExpanded = -1;

  ausstattung_contextMenuItems;
  ausstattung_rowClassRules;
  ausstattung_selectedRow: any;
  ausstattung_gridApi;
  ausstattung_gridColumnApi;
  ausstattung_columnDefs;
  ausstattung_rowData: any[];
  ausstattung_rowSelection;
  ausstattung_localeText: any;
  ausstattung_autoGroupColumnDef;
  ausstattung_groupDefaultExpanded = -1;

  betriebspunkte_contextMenuItems;
  betriebspunkte_rowClassRules;
  betriebspunkte_selectedRow: any;
  betriebspunkte_gridApi;
  betriebspunkte_gridColumnApi;
  betriebspunkte_columnDefs;
  fahrzeugstati_columndefs;
  betriebspunkte_rowData: any[];
  betriebspunkte_rowSelection;


  betriebspunkte_localeText: any;
  betriebspunkte_autoGroupColumnDef;
  betriebspunkte_groupDefaultExpanded = -1;


  fahrzeugstati_rowSelection;

  damages_contextMenuItems;
  damages_rowClassRules;
  damages_selectedRow: any;
  damages_gridApi;
  damages_gridColumnApi;
  damages_columnDefs;
  damages_rowData: any[];
  damages_rowSelection;
  damages_localeText: any;
  damages_autoGroupColumnDef;
  damages_groupDefaultExpanded = -1;

  pictures_contextMenuItems;
  pictures_rowClassRules;
  pictures_selectedRow: any;
  pictures_gridApi;
  pictures_gridColumnApi;
  pictures_columnDefs;
  pictures_rowData: any[];
  pictures_rowSelection;
  pictures_localeText: any;
  pictures_autoGroupColumnDef;
  pictures_groupDefaultExpanded = -1;

  documents_contextMenuItems;
  documents_rowClassRules;
  documents_selectedRow: any;
  documents_gridApi;
  documents_gridColumnApi;
  documents_columnDefs;
  documents_rowData: any[];
  documents_rowSelection;
  documents_localeText: any;
  documents_groupDefaultExpanded = -1;
  documents_autoGroupColumnDef;

  tabelle_localeText: any;
  services_localeText: any;
  servicepakete_localeText: any;
  sperren_localeText: any;
  selectedServices = [];
  serviceList: any;
  servicePaketList: any;
  selectedServicepakete = [];
  selectedStornierService = [];
  selectedStornierServicePaket = [];
  selectedFahrzeuge: any[] = [];
  currentFahrzeug: any;
  haendler_adressen: any;
  termin_zeiten: any;
  status_list = [];
  excelStyles;
  selectedTermindatum: "";
  selectedTerminzeit: "0000";
  ServiceAnlegenisClicked = false;
  PaketAnlegenisClicked = false;
  sideBar;
  current_index = 1;
  anzahl_fahrzeuge;
  schaeden_schadensarten_bez_object = {};
  damages_frameworkComponents: { downloadPictureButtonRenderer: any };
  pictures_frameworkComponents: { downloadPictureButtonRenderer: any };
  documents_frameworkComponents: { downloadDocumentButtonRenderer: any };
  general_fahrzeug_info: any;
  column_sql_filter = "";
  filter_save: any;
  refresh_button_disable = false;
  countDamagePics = 0;


  constructor(
    private translate: TranslateService,
    private changeDetection: ChangeDetectorRef,
    private _script: ScriptLoaderService,
    public globalService: GlobalService,
    private dataService: DataService,
    private alertService: AlertService,
    private spinnerService: NgxLoadingSpinnerService,
  ) {

    this.haupttabelle_rowSelection = "multiple";
    this.addServiceFzgListGrid_rowSelection = "single";
    this.addLagerFzgListGrid_rowSelection = "single";
    this.lager_rowSelection = "multiple";
    this.sperren_rowSelection = "single";
    this.ausstattung_rowSelection = "single";
    this.services_rowSelection = "multiple";
    this.rowGroupPanelShow = "always";

    this.getdruckmenuElemente();

    this.sideBar = {
      toolPanels: [
        {
          //  flex: 1,
          id: "filters",
          labelDefault: this.translate.instant("ERWEITERTER_FILTER"),
          labelKey: "filters",
          iconKey: "filter",
          toolPanel: "agFiltersToolPanel",
        },
      ],
      position: "left",
      //   defaultToolPanel: 'filters'
    };

    this.excelStyles = [
      {
        id: "header",
        interior: {
          color: "#2a3a4c",
          pattern: "Solid",
        },
        font: {
          bold: true,
          color: "#F5F5F5",
        },
      },
    ];

    this.services_rowClassRules = {
      "cis-primary-background-white-color": function (params) {
        if (params.data == null) {
          return true;
        }
      },

      "sperre-aktiv": function (params) {

        let node = params.node;

        if (params.data == null) {
          return false;
        }

        if (node.data.DLFLOEKZ == "L" || node.data.DLFLOEKZ == "0") return true;
      },
    };

    this.lager_rowClassRules = {
      "cis-primary-background-white-color": function (params) {
        if (params.data == null) {
          return true;
        }
      },
      "sperre-aktiv": function (params) {

        let node = params.node;

        if (params.data == null) {
          return false;
        }

        if (node.data.LADLOEKZ == "L" || node.data.LADLOEKZ == "0") return true;
      },
    };

    this.damages_rowClassRules = {
      "cis-primary-background-white-color": function (params) {
        if (params.data == null) {
          return true;
        }
      },
    };

    this.services_localeText = {
      noRowsToShow: this.translate.instant(
        "KEINE_DL_GEFUNDEN"
      ),
    };

    this.ausstattung_localeText = {
      noRowsToShow: this.translate.instant(
        "KEINE_AUSSTATTUNGEN_GEFUNDEN"
      ),
    };

    this.damages_localeText = {
      noRowsToShow: this.translate.instant(
        "KEINE_GEFUNDEN"
      ),
    };

    this.servicepakete_localeText = {
      noRowsToShow: this.translate.instant(
        "KEINE_DL_PAKETE_FUER_AUSGW_FAHRZEUG_GEFUNDEN"
      ),
    };

    this.lager_localeText = {
      noRowsToShow: this.translate.instant(
        "KEIN_LAGER_GEFUNDEN"
      ),
    };

    this.sperren_localeText = {
      noRowsToShow: this.translate.instant(
        "KEINE_SPERREN_FUER_FAHRZEUG_GEFUNDEN"
      ),
    };

    this.pictures_frameworkComponents = {
      downloadPictureButtonRenderer: <
        { new(): DownloadPictureButtonRendererComponent }
        >DownloadPictureButtonRendererComponent,
    };

    this.damages_frameworkComponents = {
      downloadPictureButtonRenderer: <
        { new(): DownloadPictureButtonRendererComponent }
        >DownloadPictureButtonRendererComponent,
    };

    this.documents_frameworkComponents = {
      downloadDocumentButtonRenderer: <
        { new(): DownloadDocumentButtonRendererComponent }
        >DownloadDocumentButtonRendererComponent,
    };

    this.services_autoGroupColumnDef = {
      headerName: this.translate.instant("SERVICE_BETRIEBSPUNKTE"),
      cellRendererParams: { suppressCount: true },
    };

    this.lager_autoGroupColumnDef = {
      headerName: this.translate.instant("LAGER_BETRIEBSPUNKTE"),
      cellRendererParams: { suppressCount: true },
    };

    this.damages_autoGroupColumnDef = {
      headerName: this.translate.instant("SCHADEN_KATEGORIE"),
      cellRendererParams: { suppressCount: true },
    };

    this.documents_autoGroupColumnDef = {
      headerName: this.translate.instant("DOKUMENT_KATEGORIE"),
      cellRendererParams: { suppressCount: true },
    };

    this.sperren_rowClassRules = {
      "sperre-aufgehoben": function (params) {
        if (params.node.data.FZHFRDAT != "0001-01-01") return true;
      },
      "sperre-aktiv": function (params) {
        if (params.node.data.FZHFRDAT == "0001-01-01") return true;
      },
    };

    this.addServiceFzgListGrid_rowClassRules = {
      "row-green": (params) => {
        if (
          params.node.data.STAT == "1" &&
          this.fzglist_addservice_object.modus == "1"
        )
          return true;
      },
      "row-orange": (params) => {
        if (
          params.node.data.STAT == "2" &&
          this.fzglist_addservice_object.modus == "1"
        )
          return true;
      },
      "row-red": (params) => {
        if (
          params.node.data.STAT == "3" &&
          this.fzglist_addservice_object.modus == "1"
        )
          return true;
      },
    };

    this.addLagerFzgListGrid_rowClassRules = {
      "row-green": (params) => {
        if (
          params.node.data.STAT == "1" &&
          this.fzglist_addlager_object.modus == "1"
        )
          return true;
      },
      "row-orange": (params) => {
        if (
          params.node.data.STAT == "2" &&
          this.fzglist_addlager_object.modus == "1"
        )
          return true;
      },
      "row-red": (params) => {
        if (
          params.node.data.STAT == "3" &&
          this.fzglist_addlager_object.modus == "1"
        )
          return true;
      },
    };

    this.addSperreFzgListGrid_rowClassRules = {
      "row-green": (params) => {
        if (
          params.node.data.STAT == "1" &&
          this.fzglist_addsperre_object.modus == "1"
        )
          return true;
      },
      "row-orange": (params) => {
        if (
          params.node.data.STAT == "2" &&
          this.fzglist_addsperre_object.modus == "1"
        )
          return true;
      },
      "row-red": (params) => {
        if (
          params.node.data.STAT == "3" &&
          this.fzglist_addsperre_object.modus == "1"
        )
          return true;
      },
    };

    this.changeTerminFzgListGrid_rowClassRules = {
      "row-green": (params) => {
        if (
          params.node.data.STAT == "1" &&
          this.fzglist_changetermin_object.modus == "1"
        )
          return true;
      },
      "row-orange": (params) => {
        if (
          params.node.data.STAT == "2" &&
          this.fzglist_changetermin_object.modus == "1"
        )
          return true;
      },
      "row-red": (params) => {
        if (
          params.node.data.STAT == "3" &&
          this.fzglist_changetermin_object.modus == "1"
        )
          return true;
      },
    };


    this.changeAddressFzgListGrid_rowClassRules = {
      "row-green": (params) => {
        if (
          params.node.data.STAT == "1" &&
          this.fzglist_changeaddress_object.modus == "1"
        )
          return true;
      },
      "row-orange": (params) => {
        if (
          params.node.data.STAT == "2" &&
          this.fzglist_changeaddress_object.modus == "1"
        )
          return true;
      },
      "row-red": (params) => {
        if (
          params.node.data.STAT == "3" &&
          this.fzglist_changeaddress_object.modus == "1"
        )
          return true;
      },
    };


    this.servicepakete_columnDefs = [
      {
        headerName: this.translate.instant("HINZUGEFÜGT_AM"),
        field: "ERSTELLDATUM",
        suppressMenu: true,
        tooltipField: "ERSTELLDATUM",
        cellStyle: {
          color: "#757575",
          "font-weight": "600",
        },
      },
      {
        headerName: "Code",
        suppressMenu: true,
        field: "BEAOPTIO",
        tooltipField: "BEAOPTIO",
        cellStyle: {
          color: "#2a3a4c",
          "font-weight": "700",
        },
      },
      {
        headerName: this.translate.instant("SERVICEPAKET"),
        suppressMenu: true,
        field: "DILBEZ25",
        tooltipField: "DILBEZ25",
        width: 310,
        cellStyle: {
          color: "#2a3a4c",
          "font-weight": "700",
        },
      },
      {
        headerName: this.translate.instant("AUFTRAGGEBER"),
        suppressMenu: true,
        field: "BEAREKND",
        cellStyle: {
          color: "#2a3a4c",
          "font-weight": "700",
        },
      },
      {
        headerName: "Status",
        hide: true,
        suppressMenu: true,
        field: "STATUS",
        valueFormatter: this.statusFormatter.bind(this),
        cellClass: function (params) {
          if (params.value == "STATUS_BESTAETIGT") {
            return "cis_status_bestaetigt";
          }

          if (params.value == "STATUS_BEAUFTRAGT") {
            return "cis_status_beauftragt";
          }

          if (params.value == "STATUS_ERLEDIGT") {
            return "cis_status_erledigt";
          }

          if (params.value == "STATUS_REGELPROZESS") {
            return "cis_status_angelegt";
          }

          if (params.value == "STATUS_ABGELEHNT") {
            return "cis_status_abgelehnt";
          }
        },
      },
    ];

    this.addServiceFzgListGrid_defaultColDef = {
      suppressMenu: true,
    };

    this.addLagerFzgListGrid_defaultColDef = {
      suppressMenu: true,
    };

    this.serviceGrid_defaultColDef = {
      suppressMenu: true,
    };

    this.lagerGrid_defaultColDef = {
      suppressMenu: true,
    };

    this.sperrenGrid_defaultColDef = {
      suppressMenu: true,
    };

    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
      sortable: true,
      floatingFilter: true,
      filterParams: {
        suppressAndOrCondition: true,
      },
      enableRowGroup: true,
      suppressMenu: false,
    };

    this.haupttabelle_columnTypes = {
      euDateColumn: {
        valueFormatter: euCellRenderer,
        filterParams: {
          // provide comparator function
          comparator: function (filterLocalDateAtMidnight, cellValue) {
            var dateAsString = cellValue;
            if (dateAsString == null) return 0;

            // In the example application, dates are stored as dd/mm/yyyy
            // We create a Date object for comparison against the filter date
            var dateParts = dateAsString.split("-");
            var day = Number(dateParts[2]);
            var month = Number(dateParts[1]) - 1;
            var year = Number(dateParts[0]);

            var cellDate = new Date(year, month, day);
            if (cellDate < filterLocalDateAtMidnight) {
              return -1;
            } else if (cellDate > filterLocalDateAtMidnight) {
              return 1;
            } else {
              return 0;
            }
          },
        },
      },
    };



    this.services_contextMenuItems = (params) => {
      return this.getServices_contextMenuItems(params);
    };

    this.addServiceFzgListGrid_contextMenuItems = (params) => {
      return this.getAddServiceFzgListGrid_contextMenuItems(params);
    };

    this.addLagerFzgListGrid_contextMenuItems = (params) => {
      return this.getAddLagerFzgListGrid_contextMenuItems(params);
    };


    this.changeAddressFzgListGrid_contextMenuItems = (params) => {
      return this.changeAdresseFzgListGrid_contextMenuItems(params);
    };

    this.changeTerminFzgListGrid_contextMenuItems = (params) => {
      return this._changeTerminFzgListGrid_contextMenuItems(params);
    };


    this.addSperreFzgListGrid_contextMenuItems = (params) => {
      return this.getAddSperreFzgListGrid_contextMenuItems(params);
    };

    this.haupttabelle_contextMenuItems = (params) => {
      return this.getHaupttabelle_contextMenuItems(params);
    };

    this.lager_contextMenuItems = (params) => {
      return this.getLager_contextMenuItems(params);
    };

    this.sperren_contextMenuItems = (params) => {
      return this.getSperren_contextMenuItems(params);
    };


    this.ausstattung_contextMenuItems = (params) => {
      return this.getAusstattung_contextMenuItems(params);
    };




    this.haupttabelle_rowClassRules = {


      "sperre-aktiv": function (params) {

        let node = params.node;

        if (params.node.allLeafChildren !== undefined) {
          node = params.node.allLeafChildren[0];
        }


        if (node.data.FZDLOEKZ == "L" || node.data.FZDLOEKZ == "0") return true;
      },
    };



  }

  selectedDiensleistungFilter: string = "";
  diensleistungen_list = [];

  getselectedDiensleistungFilter() {
    let params = new HttpParams();
    /* 
        if (this.selectedbenutzer != this.globalservice.ref01.login_benutzerid) {
          params = params.append("berechtigung_benutzer", this.selectedbenutzer)
        }
     */
    this.dataService.call('PlatztoolView', 'getDiensleistungenAll', params).subscribe((data) => {


      if (data != null) {
        this.diensleistungen_list = data.diensleistungenall;


        /*         if (data.diensleistungenall.length > 0)
                this.selectedDiensleistungFilter = data.diensleistungenall[0]; */
        // alert(JSON.stringify(data));

        setTimeout(() => {
          $('#diensleistungSelect').selectpicker('refresh');
        }, 500);


      }
    })


  }

  selectedDiensleistungFilterSelected() {





    if (this.selectedDiensleistungFilter != null) {
      this.refreshHaupttabelle();
    }

  }


  getHaupttabelleAktiveSelektion() {

    if (this.haupt_tabelle_aktion == 'platz') {
      return this.translate.instant("PLATZ_FAHRZEUGE");
    }

    if (this.haupt_tabelle_aktion == 'loekz') {
      return this.translate.instant("GELOESCHTE_FZG");
    }

    if (this.haupt_tabelle_aktion == 'gesperrten') {
      return this.translate.instant("GESPERRTEN_FZG");
    }

    return this.translate.instant("ALLE_FAHRZEUGE");

  }



  getDropdownTextServiceLager(aktion) {

    if (aktion != 'aktiv') {
      return this.translate.instant("GELOESCHTE");
    }

    return this.translate.instant("AKTIVE");

  }



  nextFahrzeug_rechts() {
    this.current_index++;

    if (this.current_index >= this.selectedFahrzeuge.length) {
      this.current_index = this.selectedFahrzeuge.length;
    }
    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab);
  }

  nextFahrzeug_links() {
    this.current_index--;

    if (this.current_index <= 1) {
      this.current_index = 1;
    }

    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab);
  }

  ngOnInit() {
    let PROGRAMM_Auftragverwaltung = 43;

    this.getProgsBerechtigungForUser(PROGRAMM_Auftragverwaltung);

    setTimeout(() => {
      this.set_HauptTabelle();
    }, 300);
  }

  ngAfterViewInit(): void {

    console.log("NGAFTERVIEWINIT");

    $("#date_termin .input-group.date").datepicker("destroy");

    $("#date_termin .input-group.date").datepicker({
      todayBtn: "linked",
      keyboardNavigation: false,
      forceParse: false,
      language: "de",
      calendarWeeks: true,
      format: "dd.mm.yyyy",
      autoclose: true,
    });

    this.getselectedDiensleistungFilter();
  }

  //   toDateTime($event, ref2: any, dateF: number, timeF: number) {
  //     let ref = ref2[1].felder[dateF];
  //    // alert(JSON.stringify(ref2[1].felder[dateF]));
  // let element=$event.inst.element;
  //    element.placeholder = ref.felder;
  //     if (ref.disabled=="true")
  //     element.disabled = true;


  //     if (ref.value != "01.01.0001") {
  //       try {
  //         let ref3 = ref2[1].felder[timeF];

  //         let datum = moment(ref.value + ref3.value, "DD.MM.YYYYhh:mm:ss");
  //         ref.valueNeu = datum;
  //         ref3.valueNeu = datum;
  //       } catch (e) {
  //         alert("error 344: "+e.toString());
  //       }
  //     }

  //     alert(JSON.stringify($event.inst.element))
  //   }


  sucheTimePaar(ref_original: any, json: any) {

    if (ref_original.all_ref == "") return null;

    let Suche = ref_original.all_ref;
    let ref = this.sucheFelderRef(Suche, json);
    if (ref) return ref;
    return null;
  }

  clearDateTime(ref: any, tab: any) {
    ref.neuValueTS = moment("01.01.000100:00:00", "DD.MM.YYYYhh:mm:ss");
    ref.value = "01.01.0001";

    let time_ref = this.sucheTimePaar(ref, tab.content);
    if (time_ref == null) return;
    time_ref.value = "00:00:00";
  }

  setDateTime(ref: any, tab: any) {
    try {
      let datumOriginal = moment(ref.neuValueTS);

      let datum = datumOriginal.format("DD.MM.YYYY");

      ref.value = datum;

      let zeit = datumOriginal.format("hh:mm:ss");

      let time_ref = this.sucheTimePaar(ref, tab.content);
      if (time_ref == null) return;
      time_ref.value = zeit;
    } catch (e) {
      alert("ref 532 " + e.toString());
    }
  }


  toDateTime(ref: any, tab: any) {
    this.feld_init(ref);

    if (ref.neuValueTS == null) {
      if (ref.value == null) return;

      let ref_value = ref.value;
      if (ref_value == "") return;

      try {
        if (ref_value.charAt(4) == "-") {
          if (ref_value.length == 10) {
            ref_value =
              ref_value.substring(8, 10) +
              "." +
              ref_value.substring(5, 7) +
              "." +
              ref_value.substring(0, 4);
            ref.value = ref_value;
            // alert(ref_value);
          }
        }
        let value;
        // alert(ref.all_ref)
        let sucheTimePaar = this.sucheTimePaar(ref, tab.content);

        if (sucheTimePaar == null) value = "00:00:00";
        else value = sucheTimePaar.value;

        let date_time_string = ref_value + value;

        if ("01.01.000100:00:00" != date_time_string) {
          ref.neuValueTS = moment(ref_value + value, "DD.MM.YYYYhh:mm:ss");
        }

      } catch (e) {
        //  alert(4);
        alert("ref:33 " + e.message);
      }
    }
  }
  selectedColumn: string = "";

onGridReady(params) {
this.haupttabelle_gridApi = params.api;
this.haupttabelle_gridColumnApi = params.columnApi;
}





/* onHaupttabelleSortChanged(event) {
const sorted = event.columnApi
.getColumnState()


.filter(col => col.sort != null);



if (sorted.length === 0) {
this.selectedColumn = "";
} else {
// Bei Multi-Sort (Shift) nimm die zuletzt priorisierte Sort-Spalte
sorted.sort((a, b) => (b.sortIndex ?? 0) - (a.sortIndex ?? 0));
this.selectedColumn = sorted[0].colId;
}
//alert(this.selectedColumn)
event.api.refreshCells({ force: true });
} */






clearHaupttabelleFilters(): void {


  const api = this.haupttabelle_gridApi;
  const columnApi = this.haupttabelle_gridColumnApi;





  if (!api || !columnApi) {
    return;
  }

 api.setFilterModel(null);
 api.setQuickFilter("");

  columnApi.applyColumnState({
    defaultState: { sort: null }
  });

  this.selectedColumn = "";
  api.refreshCells({ force: true });


}

  set_HauptTabelle() {

    if (this.haupttabelleGrid.api !== undefined) {
      var selectedRows = this.haupttabelleGrid.api.getSelectedRows();
    }

    let params = new HttpParams();
    params = params.append("haupt_tabelle_aktion", this.haupt_tabelle_aktion);
    params = params.append(
      "column_sql_filter",
      encodeURIComponent(this.globalService.encrypt(this.column_sql_filter))
    );


    params = params.append("selectedDiensleistungFilter", this.selectedDiensleistungFilter);



    this.dataService
      .call("PlatztoolView", "getHauptTabelle", params)
      .subscribe((data) => {
        //  this.haupt_tabelle_aktion = "standard";
        this.haupttabelleGrid.api.hideOverlay();
        this.refresh_button_disable = false;

        if (data != null) {
          if (this.haupttabelle_columnDefs == null) {
            this.haupttabelle_columnDefs = data.columndef;

            for (let columndef of this.haupttabelle_columnDefs) {

//columndef.cellClass = params => this.selectedColumn === columndef.field ? 'highlight-column' : '';
 // columndef.cellClass = params => this.selectedColumn === '' ? 'highlight-column' : ''
//columndef.cellClass = params =>this.selectedColumn === columndef.field ? "highlight-column" : "";
              
delete columndef.cellClass;

delete columndef.cellClass;

columndef.cellClassRules = {
  "highlight-column": (params) => {
    if (!params.api || !params.colDef) return false;
    const activeFilters = params.api.getFilterModel();
    return activeFilters && activeFilters[params.colDef.field] !== undefined;
  }
};
           //       console.log("miguel: " );
            //      console.log(columndef)

                      


              if (columndef.field == "VERFOLGUNG_STATUS") {
                columndef.headerName = this.translate.instant("STATUS");

                (columndef.cellRenderer = "agGroupCellRenderer"),
                  (columndef.cellRendererParams = {
                    innerRenderer: this.cellRendererStatus.bind(this),
                  });
                columndef.minWidth = 105;
                columndef.maxWidth = 130;
              } else


              if (columndef.field == "FZG_STATUS") {

                columndef.suppressMenu = true,
                  columndef.floatingFilter = false,

                  columndef.cellRendererSelector = (params: ICellRendererParams) => {

                    const genderDetails = {
                      component: FahrzeugstatusRenderer,
                    };
                    return genderDetails;
                  },


                  columndef.headerName = "";
               columndef.minWidth = 45;
                  columndef.width = 75;
                columndef.maxWidth = 250;

                /*      (columndef.cellRenderer = "agGroupCellRenderer"),
                          (columndef.cellRendererParams = {
                            innerRenderer: this.cellRendererFzgStatus.bind(this),
                          });
                        columndef.minWidth = 105;
                        columndef.maxWidth = 130;
                  
              */

              } else

              if (columndef.field == "FZDFGNR") {
                if (
                  this.haupttabelle_columnDefs.filter(
                    (x) => x.field == "VERFOLGUNG_STATUS"
                  ).length <= 0
                ) {
                  columndef.cellRenderer =
                    this.cellRendererFahrgestellnummer.bind(this);
                  columndef.minWidth = 285;
                } else {
                  columndef.minWidth = 160;
                }
  columndef.width = 160;
                //  columndef.cellClass =  "cis_fahrgestellnummer";
                columndef.sortable = "true";
                columndef.filter = 'agTextColumnFilter';
                columndef.filterParams = {
                  textMatcher: (filter, value, filterText) => {
                    var filterTextLoweCase = filter.filterText.toLowerCase();
                    var valueLowerCase = filter.value.toString().toLowerCase().trim();


                    switch (filter.filterOption) {
                      case "contains":
                        const filterValuesToInclude =
                          filterTextLoweCase.split(";");
                        return (value) =>
                          filterValuesToInclude.some((element) =>
                            valueLowerCase.includes(element)
                          );

                      case "notContains":
                        const filterValuesToExclude =
                          filterTextLoweCase.split(";");
                        return (value) =>
                          !filterValuesToExclude.some((element) =>
                            valueLowerCase.includes(element)
                          );
                      case "equals":
                        const filterValuesEquals =
                          filterTextLoweCase.split(";");
                        return (value) =>
                          !filterValuesEquals.some(
                            (element) => valueLowerCase === element
                          );

                      case "notEqual":
                        const filterValuesNotEquals =
                          filterTextLoweCase.split(";");
                        return (value) =>
                          !filterValuesNotEquals.some(
                            (element) => valueLowerCase !== element
                          );
                      case "startsWith":
                        return valueLowerCase.indexOf(filterTextLoweCase) === 0;
                      case "endsWith":
                        var index =
                          valueLowerCase.lastIndexOf(filterTextLoweCase);
                        return (
                          index >= 0 &&
                          index ===
                          valueLowerCase.length - filterTextLoweCase.length
                        );
                      default:
                        // should never happen
                        console.warn("invalid filter type " + filter);
                        return false;
                    }
                  },
                };
              } else

              if (columndef.field.includes("HERST")) {
                columndef.maxWidth = 90;
              } else

              if (columndef.field.includes("LIEPL")) {
                columndef.maxWidth = 80;
              }   else                   if (columndef.filter =="agNumberColumnFilter"){

           
            columndef.width = 100;
                      }
                    else  if (columndef.filter =="agDateColumnFilter"){

               
            columndef.width = 100;
                      } else{

 columndef.width = 160;

                      }
            }
            this.addFilterChangeEvent();
          }

          if (this.haupttabelleGrid.api !== undefined) {
            var filters = this.haupttabelleGrid.api.getFilterModel();
          }

          for (let rowdata of data.rowdata) {
            if (rowdata.hasOwnProperty("VERFOLGUNG_STATUS")) {
              rowdata.VERFOLGUNG_STATUS = this.translate.instant(
                rowdata.VERFOLGUNG_STATUS
              );
            }
          }

          this.haupttabelleGrid.api.setRowData(data.rowdata);
          setTimeout(() => {
            this.haupttabelleGrid.api.redrawRows();
          }, 0);

          this.haupttabelleGrid.api.setFilterModel(filters);

          let isGroup = false;
          this.haupttabelleGrid.api.forEachNode(
            (node: RowNode, index: number) => {

              if (node.group) {
                isGroup = true;
              }
            }
          );

          if (!isGroup) {
            setTimeout(() => {
              this.onresize(
                this.haupttabelleGrid.api,
                this.haupttabelleGrid.columnApi,
                this.haupttabelle_columnDefs
              );
            }, 350);
          }

          this.haupttabelle_anzahl_auftraege =
            this.haupttabelleGrid.api.getDisplayedRowCount();
        }
      });
  }

  getHaupttabelle_contextMenuItems_result: (string | MenuItemDef)[];

  getHaupttabelle_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {






    this.getHaupttabelle_contextMenuItems_result =
      [{
        // custom item
        disabled: false,
        name: this.translate.instant("FAHRZEUG_ANZEIGEN"),
        // shortcut: 'Strg + D',
        action: () => {
          for (const iterator of this.selectedFahrzeuge) {
            let manda = iterator.FZDMANDA;
            let firma = iterator.FZDFIRMA;
            let refnr = iterator.FZDREFNR;
            let FZDFGNR = iterator.FZDFGNR;
            let FZGTYPBE = iterator.FZGTYPBE;
            this.getFzgDetailsPopupData("ANZEIGEN", "ANZEIGEN",
              manda,
              firma,
              refnr,
              FZDFGNR + " / " + FZGTYPBE
            );
          }
          // console.log('Windows Item Selected');
        },
        icon: '<i class="fa fa-eye" aria-hidden="true"></i>',
      },
      {
        // custom item
        disabled: false,
        name: this.translate.instant("FAHRZEUG_ÄNDERN"),
        // shortcut: 'Strg + D',
        action: () => {
          for (const iterator of this.selectedFahrzeuge) {
            let manda = iterator.FZDMANDA;
            let firma = iterator.FZDFIRMA;
            let refnr = iterator.FZDREFNR;
            let FZDFGNR = iterator.FZDFGNR;
            let FZGTYPBE = iterator.FZGTYPBE;
            this.getFzgDetailsPopupData("AENDERN", "AENDERN",
              manda,
              firma,
              refnr,
              FZDFGNR + " / " + FZGTYPBE
            );
          }
          // console.log('Windows Item Selected');
        },
        icon: '<i class="fa fa-wrench" aria-hidden="true"></i>',
      },

      {
        // custom item
        name: this.translate.instant("FAHRZEUGADRESSE_ÄNDERN"),
        disabled: this.selectedFahrzeuge.length > 1,
        // shortcut: 'Strg + D',
        action: () => {
          for (const iterator of this.selectedFahrzeuge) {
            let manda = iterator.FZDMANDA;
            let firma = iterator.FZDFIRMA;
            let refnr = iterator.FZDREFNR;
            let FZDFGNR = iterator.FZDFGNR;
            let FZGTYPBE = iterator.FZGTYPBE;
            this.getAdressenPopupData(
              manda,
              firma,
              refnr,
              FZDFGNR + " / " + FZGTYPBE
            );
          }
          //  this.getAdressenPopupData(null);


        },
        icon: '<i class="fa fa-map-marker" aria-hidden="true"></i>',
      },
      {
        // custom item
        name: this.translate.instant("FAHRZEUG_UMBUCHEN"),
        disabled: this.selectedFahrzeuge.length > 1,
        // shortcut: 'Strg + D',
        action: () => {
          for (const iterator of this.selectedFahrzeuge) {
            let manda = iterator.FZDMANDA;
            let firma = iterator.FZDFIRMA;
            let refnr = iterator.FZDREFNR;
            let FZDFGNR = iterator.FZDFGNR;
            let FZGTYPBE = iterator.FZGTYPBE;
            this.getFzgUmbuchenPopupData(
              manda,
              firma,
              refnr,
              FZDFGNR + " / " + FZGTYPBE
            );
          }
          //  this.getAdressenPopupData(null);


        },
        icon: '<i class="fa fa-exchange" aria-hidden="true"></i>',
      },
        "separator",

    /* {
      // custom item
      disabled: false,
      name: "Fahrzeug kopieren",
      // shortcut: 'Strg + D',
      action: () => {
        for (const iterator of this.selectedFahrzeuge) {
          let manda = iterator.FZDMANDA;
          let firma = iterator.FZDFIRMA;
          let refnr = iterator.FZDREFNR;
          let FZDFGNR = iterator.FZDFGNR;
          let FZGTYPBE = iterator.FZGTYPBE;
          this.getFzgDetailsPopupData("KOPIEREN", "Kopieren",
            manda,
            firma,
            refnr,
            FZDFGNR + " / " + FZGTYPBE
          );
        }
        // console.log('Windows Item Selected');
      },
      icon: '<i class="fa fa-info-circle">',
    }, */ {
        // custom item
        name:
          this.currentFahrzeug.FZDLOEKZ.trim() == ""
            ? this.translate.instant("FAHRZEUG_LOESCHEN")
            : this.translate.instant("FAHRZEUG_REAKTIVIEREN"),
        disabled: this.selectedFahrzeuge.length != 1,

        //  disabled: true,
        // shortcut: 'Strg + D',
        action: () => {

          if (confirm(this.translate.instant("WOLLEN_SIE_DAS_FAHRZEUG_WIRKLICH_LOESCHEN"))) {
            this.executefahrzeugLöschen();
          }

          console.log("executefahrzeugLöschen");
        },
        icon: '<i class="fa fa-times" aria-hidden="true"></i>',
      }];



    let neuSubMenu: any = [
      {
        name: this.translate.instant("DIENSTLEISTUNG_ANLEGEN"),
        disabled: this.fzglist_addservice_object.modus == "1" ? true : false,
        action: () => {
          this.getServiceFzgListPopUp();
        },
        icon: '<i class="fa fa-plus">',
      },
      {
        name: this.translate.instant("LAGER_ANLEGEN"),
        action: () => {
          this.getLagerFzgListPopUp();
        },
        icon: '<i class="fa fa-plus">',
      },
      {
        name: this.translate.instant("SPERRE_ANLEGEN"),
        action: () => {
          this.getSperreFzgListPopUp();
        },
        icon: '<i class="fa fa-plus">',
      },


      {
        name: this.translate.instant("TERMIN_AENDERN"),
        action: () => {
          //  this.getSperreFzgListPopUp();
          this.getTerminFzgListPopUp();

        },
        icon: '<i class="fa fa-plus">',
      },

      {
        name: this.translate.instant("ADRESSE_AENDERN"),
        action: () => {
          //  this.getSperreFzgListPopUp();
          this.getAddressFzgListPopUp();

        },
        icon: '<i class="fa fa-plus">',
      },

      {
        name: this.translate.instant("Download Schadensreport"),
        action: () => {
          //  this.getSperreFzgListPopUp();
          this.getDownloadSchadensreport();

        },
        icon: '<i class="fa fa-plus">',
      },
    ];



    let sub = {
      name: this.translate.instant("AKTIONEN_MEHRERE_FAHRZEUGE"),
      icon: '<i class="fa fa-wrench" aria-hidden="true"></i>',
      subMenu: neuSubMenu,
    };

    this.getHaupttabelle_contextMenuItems_result.push("separator");
    this.getHaupttabelle_contextMenuItems_result.push(sub);

    let subMenuDispokarten: any[] = [];
    //   const fun =   this.  executefahrzeugDrucken;
    for (const iterator of this.druckmenuElemente) {
      let obj = {
        name: iterator[1],
        action: () => {
          // alert(iterator[0]);
          //sfsdf
          this.executefahrzeugDrucken(iterator[0]);
        },
        //  icon: createFlagImg('fr'),
      };
      subMenuDispokarten.push(obj);

      //    alert(JSON.stringify(iterator))
    }

    sub = {
      name: this.translate.instant("DISPOKARTEN"),
      icon: '<i class="fa fa-print">',
      subMenu: subMenuDispokarten,
    };

    //this.druckmenuElemente = data;
    // alert(PARREKEY_PARDATA_PARTEXT)
    this.getHaupttabelle_contextMenuItems_result.push("separator");
    this.getHaupttabelle_contextMenuItems_result.push(sub);

    // this.druckmenuElemente = (params) => {
    //   return     this.getdruckmenuElemente(params, result);
    // };

    return this.getHaupttabelle_contextMenuItems_result;
  }

  getAddServiceFzgListGrid_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    var result: (string | MenuItemDef)[] = [
      {
        // custom item
        name: "Löschen",
        disabled: this.fzglist_addservice_object.modus == "1" ? true : false,

        action: () => {
          this.popupFzgList_loescheElement(
            params,
            this.fzglist_addservice_object,
            "SERVICE"
          );

        },
        icon: '<i class="fa fa-trash">',
      },
    ];
    return result;
  }


  onClearSelect(reference, feld, tab) {
    if (reference == null || reference == undefined) {
      this.alertService.addToast_Error(this.translate.instant("FEHLER"), this.translate.instant("LOESCHEN_NICHT_MOEGLICH"));
      return;
    }

    feld.value = "";
    feld.data_list = [];

    //reference.instance.setVal("");
    //reference.instance.refresh();
    reference.instance.hide();

    this.checkFelderPlausi(feld, tab, "LOESCHEN");

    // alert(4)
  }


  onClearSelect2(mbsc_reference, obj, field_name, value) {
    if (mbsc_reference == null || mbsc_reference == undefined) {
      this.alertService.addToast_Error(this.translate.instant("FEHLER"), this.translate.instant("LOESCHEN_NICHT_MOEGLICH"));
      return;
    }

    obj[field_name] = value;
    mbsc_reference.instance.setVal(value);
    mbsc_reference.instance.refresh();
    mbsc_reference.instance.hide();
  }


  getAddLagerFzgListGrid_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    var result: (string | MenuItemDef)[] = [
      {
        // custom item
        name: "Löschen",
        disabled: this.fzglist_addlager_object.modus == "1" ? true : false,

        action: () => {
          this.popupFzgList_loescheElement(
            params,
            this.fzglist_addlager_object,
            "LAGER"
          );


        },
        icon: '<i class="fa fa-trash">',
      },
    ];
    return result;
  }


  changeAdresseFzgListGrid_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    var result: (string | MenuItemDef)[] = [
      {
        // custom item
        name: "Löschen",
        disabled: this.fzglist_changeaddress_object.modus == "1" ? true : false,

        action: () => {
          this.popupFzgList_loescheElement(
            params,
            this.fzglist_changeaddress_object,
            "ADRESSE"
          );


        },
        icon: '<i class="fa fa-trash">',
      },
    ];
    return result;
  }


  _changeTerminFzgListGrid_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    var result: (string | MenuItemDef)[] = [
      {
        // custom item
        name: this.translate.instant("LOESCHEN"),
        disabled: this.fzglist_changetermin_object.modus == "1" ? true : false,

        action: () => {
          this.popupFzgList_loescheElement(
            params,
            this.fzglist_changetermin_object,
            "TERMIN"
          );


        },
        icon: '<i class="fa fa-trash">',
      },
    ];
    return result;
  }



  getAddSperreFzgListGrid_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    var result: (string | MenuItemDef)[] = [
      {
        // custom item
        name: "Löschen",
        // disabled: this.fzglist_addlager_object.modus == "1" ? true : false,
        disabled: false,

        action: () => {
          this.popupFzgList_loescheElement(
            params,
            this.fzglist_addlager_object,
            "SPERRE"
          );
        },
        icon: '<i class="fa fa-trash">',
      },
    ];
    return result;
  }

  onSelectionChanged(grid) {
    const selectedNodes = grid.api.getSelectedNodes();
    if (selectedNodes.length > 1) {
      const firstGroupLevel = selectedNodes[0].level;
      const hasDifferentGroupLevel = selectedNodes.some(node => node.level !== firstGroupLevel);
      if (hasDifferentGroupLevel) {
        // Deselect all nodes if they have different group levels
        selectedNodes.forEach(node => node.setSelected(false));
      }
    }
  }

  getServices_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    if (params.node.data === undefined) {
      return;
    }

    if (this.service_tabelle_aktion == 'loekz') {
      var result: (string | MenuItemDef)[] = [
        {

          name: this.translate.instant("REAKTIVIEREN"),
          action: () => {

            const selectedNodes = this.servicesGrid.api.getSelectedNodes();
            const nodeArray = [];

            if (selectedNodes.length > 0) {
              if (selectedNodes[0].level == 1) {
                selectedNodes.forEach(row => {
                  nodeArray.push(row.data);
                });

                this.loeschenServiceLager(nodeArray, null, "");
              }
            }


          }
        }];
    } else if (params.node?.data.DL_STATUS == "0001-01-01") {
      var result: (string | MenuItemDef)[] = [
        {
          disabled: params.api.getSelectedRows().length > 1,
          name: this.translate.instant("BEARBEITEN"),
          action: () => {
            this.getServicePopupData(params.node?.data);


          },
          icon: '<i class="fa fa-pencil-square-o">',
        },
        "separator",
        {

          name: this.translate.instant("ERLEDIGEN"),
          action: () => {

            const selectedNodes = this.servicesGrid.api.getSelectedNodes();
            const nodeArray = [];

            if (selectedNodes.length > 0) {
              if (selectedNodes[0].level == 1) {
                selectedNodes.forEach(row => {
                  nodeArray.push(row.data);
                });


                this.erledigeService(nodeArray);


                ///   this.loeschenServiceLager(nodeArray, null, "");
              }
            }


          },
          icon: '<i class="fa fa-check-circle">',
        },
        {

          name: this.translate.instant("LOESCHEN"),
          action: () => {

            const selectedNodes = this.servicesGrid.api.getSelectedNodes();
            const nodeArray = [];

            if (selectedNodes.length > 0) {
              if (selectedNodes[0].level == 1) {
                selectedNodes.forEach(row => {
                  nodeArray.push(row.data);
                });

                this.loeschenServiceLager(nodeArray, null, "L");
              }
            }

          },
          icon: '<i class="fa fa-trash">',
        },
      ];
    } else {
      var result: (string | MenuItemDef)[] = [
        {

          disabled: params.api.getSelectedRows().length > 1,
          name: this.translate.instant("BEARBEITEN"),
          action: () => {
            this.getServicePopupData(params.node?.data);


          },
          icon: '<i class="fa fa-pencil-square-o">',
        },
        "separator",
        {


          name: this.translate.instant("LOESCHEN"),
          action: () => {
            const selectedNodes = this.servicesGrid.api.getSelectedNodes();

            const nodeArray = [];

            if (selectedNodes.length > 0) {
              if (selectedNodes[0].level == 1) {
                selectedNodes.forEach(row => {
                  nodeArray.push(row.data);
                });

                this.loeschenServiceLager(nodeArray, null, "L");
              }
            }


          },
          icon: '<i class="fa fa-trash">',
        },
      ];
    }
    return result;
  }

  getLager_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {


    if (this.lager_tabelle_aktion == 'loekz') {
      var result: (string | MenuItemDef)[] = [
        {

          name: this.translate.instant("REAKTIVIEREN"),
          action: () => {
            const selectedNodes = this.lagerGrid.api.getSelectedNodes();
            const nodeArray = [];

            if (selectedNodes.length > 0) {
              if (selectedNodes[0].level == 1) {
                selectedNodes.forEach(row => {
                  nodeArray.push(row.data);
                });

                this.loeschenServiceLager(null, nodeArray, "");
              }
            }
          }
        }];
    } else {
      var result: (string | MenuItemDef)[] = [
        {
          disabled: params.api.getSelectedRows().length > 1,
          name: this.translate.instant("BEARBEITEN"),
          action: () => {
            this.getLagerPopupData(params.node?.data);


          },
          icon: '<i class="fa fa-pencil-square-o">',
        },
        {

          name: this.translate.instant("LOESCHEN"),
          action: () => {

            const selectedNodes = this.lagerGrid.api.getSelectedNodes();
            const nodeArray = [];

            if (selectedNodes.length > 0) {
              if (selectedNodes[0].level == 1) {
                selectedNodes.forEach(row => {
                  nodeArray.push(row.data);
                });

                this.loeschenServiceLager(null, nodeArray, "L");
              }
            }
          },
          icon: '<i class="fa fa-trash">',
        },
      ];
    }
    return result;
  }


  getSperren_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {

    var result: (string | MenuItemDef)[] = [];

    if (params.node?.data.FZHFRDAT == '0001-01-01') {
      result = [

        {
          // custom item
          name: this.translate.instant("FREIGEBEN"),

          action: () => {
            this.sperrenFreigebenLoeschen(params.node?.data, "FREIGABE");


          },

        },
        "separator",
        {
          // custom item
          name: this.translate.instant("LOESCHEN"),

          action: () => {
            this.sperrenFreigebenLoeschen(params.node?.data, "LOESCHEN");


          },

        }
      ];
    } else {
      result = [{
        // custom item
        name: this.translate.instant("LOESCHEN"),

        action: () => {
          this.sperrenFreigebenLoeschen(params.node?.data, "LOESCHEN");


        },

      }
      ];
    }

    return result;
  }


  getAusstattung_contextMenuItems(
    params: GetContextMenuItemsParams
  ): (string | MenuItemDef)[] {
    var result: (string | MenuItemDef)[] = [];

    result = [
      {
        name: this.translate.instant("LOESCHEN"),
        action: () => {
          this.ausstattungLoeschen(params.node?.data);
          //  this.sperrenFreigebenLoeschen(params.node?.data, "FREIGABE");
        },

      }
    ];
    return result;
  }



  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr);
    this.dataService
      .call("BerechtigungGlobalView", "berechtigung_get_value", params)
      .subscribe((data) => {
        if (data != null) {
          this.hauptTabs_berechtigung = data[4];
          this.hauptTabs_bearbeiten_berechtigung = data[21];
        }
      });
  }

  getZipFileSchadensbilder() {
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZDFGNR", this.currentFahrzeug.FZDFGNR);

    this.dataService
      .call("PlatztoolView", "getZIPSchadensbilder", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          if (data.hasOwnProperty("zipFileBase64")) {
            this.downloadZipSchadensbilder(data.zipFileBase64);
          }
        }
      });
  }

  autoSizeAll(gridColumnApi) {
    var allColumnIds: any[] = [];
    gridColumnApi.getAllColumns().forEach((column) => {
      allColumnIds.push(column.colId);

    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }

  haupttabelle_onSelectionChanged(haupttabelleGrid) {
    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length == 0) {
      this.haupttabelle_selectedRow = null;
    }

    this.selectedFahrzeuge = [];

    selectedRows.forEach((selectedRow) => {
      this.referenznummer_tabheader = selectedRow.FZDREFNR;

      var obj = {
        FZDMANDA: selectedRow.FZDMANDA,
        FZDFIRMA: selectedRow.FZDFIRMA,
        FZDFGNR: selectedRow.FZDFGNR,
        FZDREFNR: selectedRow.FZDREFNR,
        FZDHERST: selectedRow.FZDHERST,
        FZGTYP: selectedRow.FZGTYP.trim(),
        FZGTYPGR: selectedRow.FZGTYPGR,
        FZGTYPKL: selectedRow.FZGTYPKL,
        FZGNEUKZ: selectedRow.FZGNEUKZ,
        FZGFZKEN: selectedRow.FZGFZKEN,
        FZGWERK: selectedRow.FZGWERK,
        FZRREKDN: selectedRow.FZRREKDN,
        FZDABSLA: selectedRow.FZDABSLA,
        FZDABSPL: selectedRow.FZDABSPL,
        FZDABSOR: selectedRow.FZDABSOR,
        FZGFARBZ: selectedRow.FZGFARBZ,
        FZGTYPKL_BESC: selectedRow.FZGTYPKL_BESC,
        FZGNEUKZ_BESC: selectedRow.FZGNEUKZ_BESC,
        FZGMJAHR: selectedRow.FZGMJAHR,
        FZDKADAT: selectedRow.FZDKADAT,
        FZDKAZEI: selectedRow.FZDKAZEI,
        FZDEIZEI: selectedRow.FZDEIZEI,
        FZDBEZEI: selectedRow.FZDBEZEI,
        FZDTPZEI: selectedRow.FZDTPZEI,
        FZDEIDAT: selectedRow.FZDEIDAT,
        FZDTPDAT: selectedRow.FZDTPDAT,
        FZDBEDAT: selectedRow.FZDBEDAT,
        FZDLIELA: selectedRow.FZDLIELA,
        FZDLIEOR: selectedRow.FZDLIEOR,
        FZDLIEST: selectedRow.FZDLIEST,
        FZDLIEPL: selectedRow.FZDLIEPL,
        FZDLIEN1: selectedRow.FZDLIEN1,
        FZDTEDAT: selectedRow.FZDTEDAT,
        FZGTYPBE: selectedRow.FZGTYPBE,
        FZDLOEKZ: selectedRow.FZDLOEKZ,
      };

      this.selectedFahrzeuge.push(obj);

      this.haupttabelle_selectedRow = selectedRow;

      if (this.selectedTab == null) {
        this.selectedTab = 0;
      }

      setTimeout(() => {
        $('[href="#tab-' + this.selectedTab + '"]').tab("show");
      }, 100);
    });

    if (
      this.selectedFahrzeuge.length < this.current_index &&
      this.selectedFahrzeuge.length > 0
    ) {
      this.current_index = this.selectedFahrzeuge.length;
    }

    if (this.haupttabelle_selectedRow != null) {
      this.selectedFahrzeuge.reverse();

      this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

      this.tabClicked(this.selectedTab);
      this.get_Dienstleistungen();
      this.get_Lager_Dienstleistungen();
      this.get_Schaeden();
      // this.get_Pakete();
    }
  }

  changeView() {
    this.haupttabelle_selectedRow = null;
    this.selectedFahrzeuge = [];
    this.currentFahrzeug = null;
    this.spinnerService.show();
    this.set_HauptTabelle();
  }

  refreshHaupttabelle() {
    this.status_list = [];
    this.set_HauptTabelle();
    this.get_Dienstleistungen();
    this.getAllgemeinInfo();
    this.get_Schaeden();
  }

  onExcelExport(only_selected) {
    //var timeDate =    formatDate(new Date(), "yyyy.MM.dd_hh.mm.ss", "de");
    var timeDate = moment().format("YYYY.MM.DD_hh.mm.ss")
    console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName:
        "YMS_" +
        this.translate.instant("PLATZVERWALTUNG") +
        "_" +
        timeDate +
        ".xlsx",
      sheetName: this.translate.instant("PLATZVERWALTUNG"),
      onlySelected: only_selected,
    };

    this.haupttabelleGrid.api.exportDataAsExcel(params);

  }

  onFilterTextBoxChanged() {
    var tmpObject = <HTMLInputElement>(
      document.getElementById("filter-text-box")
    );
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

  tabClicked(tabid) {
    this.selectedTab = tabid;
    switch (this.selectedTab) {
      case 0: {
        this.getAllgemeinInfo();
        break;
      }

      case 1: {
        this.get_Dienstleistungen();
        break;
      }

      case 2: {
        this.get_Lager_Dienstleistungen();
        break;
      }

      case 3: {
        this.get_Sperren();
        break;
      }
      case 4: {
        this.getTabZusatzbilder();
      }

      case 5: {
        this.get_Schaeden();
        break;
      }

      case 6: {
        this.get_Dokumente();
        break;
      }

      case 8: {
        this.get_Platzverlauf();
        break;
      }

      case 10: {
        this.get_Ausstattung();
        break;
      }

      case 11: {
        this.get_Betriebspunkte();
        break;
      }

      case 12: {
        this.get_Fahrzeugstati();
        break;
      }




    }
  }

  tabClicked_pill(tabid) {
    this.selectedTab_pill = tabid;

    setTimeout(() => {
      this.servicesGrid.api.sizeColumnsToFit();
      this.lagerGrid.api.sizeColumnsToFit();
      this.servicepaketeGrid.api.sizeColumnsToFit();
    }, 20);
  }

  get_Lager_Dienstleistungen() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("lager_tabelle_aktion", this.lager_tabelle_aktion);

    this.dataService
      .call("PlatztoolView", "getTabLagerdienstleistungen", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.lager_columnDefs == null) {
            if (this.lager_columnDefs == null) {
              for (let columndef of data.columndef) {
                if (columndef.field == "LADBEPKT") {
                  columndef.rowGroup = true;
                  columndef.hide = true;
                  columndef.valueFormatter = gridBetriebspunktFormatter;
                }

                if (columndef.field == "DILBEZ25") {
                  //columndef.minWidth = 100;
                  columndef.tooltip = (params) => params.value;
                  columndef.cellClass = "cis-primary-color";
                }

                if (columndef.type == "euDateColumn") {
                  columndef.valueFormatter = euCellRenderer;
                }
              }

              this.lager_columnDefs = data.columndef;
            }
          }

          this.lagerGrid.api.setRowData(data.rowdata);
          this.lagerGrid.api.setHeaderHeight(23);

          console.log("LAGER JSON");

          setTimeout(() => {
            this.lagerGrid.api.sizeColumnsToFit();
          }, 180);
        }
      });
  }

  openWinbox() {
    new WinBox("Fahrgestellnummer / Typenbezeichnung", {
      x: "center",
      fullscreen: false,
      y: "center",
      //  width: "50%",
      //style:"background-color:#2a3a4c",
      height: "70%",
      class: "winbox-primary no-full winbox_header",
      mount: document.getElementById("dialog-add-services"), // .cloneNode(true)
    });
  }

  get_Dokumente() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDFGNR", this.currentFahrzeug.FZDFGNR);

    this.dataService
      .call("PlatztoolView", "getTabDokumente", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.documents_columnDefs == null) {
            data.document_list.columndef.push({
              maxWidth: 75,
              field: "DOWNLOAD",
              headerName: "",
              cellRenderer: DownloadDocumentButtonRendererComponent,
              cellRendererParams: {
                onClick: this.onDocumentDownloadButtonClick.bind(this),
                label: "Click 1",
              },
            });

            for (let columndef of data.document_list.columndef) {
              if (columndef.field == "FSPKATEG") {
                columndef.rowGroup = true;
                columndef.hide = true;
                columndef.maxWidth = 145;
                columndef.cellClass = "cis-primary-color";
                columndef.valueFormatter =
                  this.gridSchadenskategorieFormatter.bind(this);
              }

              if (columndef.field == "FSPPROT") {
                columndef.minWidth = 160;
                columndef.cellClass = "cis-primary-color";
                columndef.maxWidth = 160;
                columndef.valueFormatter =
                  this.gridDocumentNameFormatter.bind(this);
              }

              if (columndef.field == "FSPERSDA") {
                columndef.minWidth = 160;
                columndef.maxWidth = 160;
                columndef.valueFormatter = (params) => {
                  return (
                    moment(params?.data?.FSPERSDA).format("DD.MM.YYYY") +
                    " " +
                    params?.data?.FSPERSZE.substring(0, 5)
                  );
                };
              }

              if (columndef.field == "FSPERSZE") {
                columndef.hide = true;
                columndef.minWidth = 115;
                columndef.maxWidth = 115;
              }

              if (columndef.field == "FSPKUSER") {
                columndef.minWidth = 125;
                columndef.maxWidth = 125;
              }

              if (columndef.field == "SPMEMPF") {
                columndef.tooltip = (params) => params.value;
                columndef.valueFormatter = (params) => {
                  if (params?.data?.SPMSNDDA == null) {
                    return "-";
                  }
                };

                columndef.cellClass = (params) => {
                  if (
                    params?.data?.SPMSNDDA == "0001-01-01" ||
                    params?.data?.SPMSNDDA == null
                  ) {
                    return "cis_status_fehlgeschlagen";
                  } else {
                    return "cis_status_erledigt";
                  }
                };
              }
            }

            this.documents_columnDefs = data.document_list.columndef;
          }

          console.log(data);

          this.documentsGrid.api.setRowData(data.document_list.rowdata);
          this.documentsGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.documentsGrid.api.sizeColumnsToFit();
          }, 200);
        }
      });
  }

  set_paket(addpaket) {

    var selected_paket = Object.assign(
      {},
      addpaket.list_pakete.filter(
        (element) => element.ASKKEY30 == addpaket.paket.ASKKEY30
      )[0]
    );
    let params = new HttpParams();
    params = params.append("selected_aukdn", selected_paket.ASKKNDNR);

    this.dataService
      .call("PlatztoolView", "filterKunde", params)
      .subscribe((data) => {
        if (data != null) {
          addpaket.pakete_kunden = [...data.kunden];

          selected_paket.DLFREKDN = selected_paket.ASKKNDNR;
          selected_paket.DLFAUKDN = selected_paket.ASKKNDNR;

          addpaket.paket = selected_paket;
        }
      });

    this.changeDetection.detectChanges();
  }

  set_dienstleistung(addservice) {
    var temp_dienstleistung = Object.assign(
      {},
      addservice.list_kundendienstleistungen.filter(
        (element) => element.value == addservice.dienstleistung.DLFOPTIO_DLFAUKDN
      )[0]
    );

    let params = new HttpParams();
    params = params.append("FZDMANDA", addservice.FZDMANDA);
    params = params.append("FZDFIRMA", addservice.FZDFIRMA);
    params = params.append("FZDREFNR", addservice.FZDREFNR);
    params = params.append("selected_rekdn", temp_dienstleistung.DLFREKDN);
    params = params.append("selected_aukdn", temp_dienstleistung.DLFAUKDN);

    this.dataService
      .call("PlatztoolView", "filterKunde", params)
      .subscribe((data) => {
        if (data != null) {
          addservice.services_kunden = [...data.kunden];
          addservice.dienstleistung.ERART = temp_dienstleistung.ERART;
          addservice.dienstleistung.DLFREKDN = temp_dienstleistung.DLFREKDN;
          addservice.dienstleistung.DLFAUKDN = temp_dienstleistung.DLFAUKDN;
          addservice.dienstleistung.DLFRECKZ = temp_dienstleistung.DLFRECKZ;
          addservice.dienstleistung.DLFOPTIO = temp_dienstleistung.DLFOPTIO;
          addservice.dienstleistung.DLFBEPKT = temp_dienstleistung.DLFBEPKT;
          addservice.dienstleistung.DITYP = temp_dienstleistung.DITYP;
          addservice.dienstleistung.DLFKENDB = temp_dienstleistung.DLFKENDB;
          addservice.dienstleistung.DLFLITER = temp_dienstleistung.DLFLITER;
        }
      });
  }

  set_fzglist_dienstleistungen() {
    var temp_dienstleistung = Object.assign(
      {},
      this.fzglist_addservice_object.list_dienstleistungen.filter(
        (element) =>
          element.value ==
          this.fzglist_addservice_object.dienstleistung.DLFOPTIO
      )[0]
    );

    this.fzglist_addservice_object.dienstleistung.DITYP =
      temp_dienstleistung.dildityp;
    this.fzglist_addservice_object.dienstleistung.DLFBEPKT =
      temp_dienstleistung.dilbepkt;

    this.fzglist_addservice_object.dienstleistung.DLFLITER = "0";
    this.fzglist_addservice_object.dienstleistung.DLFKENDB = "";
  }

  getNewDienstleistungObject() {
    return {
      DLFMANDA: "",
      DLFFIRMA: "",
      DLFREFNR: "",
      DLFUFIRM: "",
      DLFUREFN: "0",
      DLFPOSNR: "",
      DLFREKDN: "",
      DLFAUKDN: "",
      DLFLOEKZ: "",
      DLFOPTIO: "",
      DLFBEPKT: "",
      DLFRECKZ: "",
      DLFLITER: "0",
      DLFKENDB: "",
      DLFTEXT1: "",
      DLFTEXT2: "",
      DLFPREIS: "0",
      DLFDEVIS: "",
      DLFZUAB: "0",
      DLFERSDA: "01.01.0001",
      DLFERLDA: "01.01.0001",
      DLFSEDAT: "01.01.0001",
      DLFS1DAT: "01.01.0001",
      DLFSEFIR: "",
      DLFREDAT: "01.01.0001",
      DLFUSER: "",
      DLFRENR: "0",
      DLFRENR_DLFREDAT: "",
      DLFOPTIO_DLFAUKDN: null,
      DITYP: "",
      ERART: "",
    };
  }

  getNewSperreObject() {
    return {
      FZHMANDA: "",
      FZHFIRMA: "",
      FZHLOEKZ: "",
      FZHREFNR: "",
      FZHSPCOD: "",
      FZHSPDAT: "01.01.0001",
      FZHSPZEI: "00:00:00",
      FZHSPUSR: "",
      FZHFRDAT: "01.01.0001",
      FZHFRZEI: "00:00:00",
      FZHFRUSR: "",
      FZHVERU: "",
    };
  }

  getNewPaketObject() {
    return {
      ASKMANDA: "",
      ASKFIRMA: "",
      ASKBEZ35: "",
      ASKHERST: "",
      ASKKEY30: "",
      ASKKNDNR: "",
      KSPRECKZ: "",
      DLFAUKDN: "",
      DLFREKDN: "",
    };
  }

  getNewLagerObject() {
    return {
      LADMANDA: "",
      LADFIRMA: "",
      LADREFNR: "",
      LADKNDNR: "",
      LADLOEKZ: "",
      LADREKDN: "",
      LADEIDAT: "01.01.0001",
      LADAUDAT: "01.01.0001",
      LADSEDAT: "01.01.0001",
      LADS1DAT: "01.01.0001",
      LADBEDAT: "01.01.0001",
      LADHANBE: false,
      LADRENR: "0",
      LADREDAT: "01.01.0001",
      LADRENR_LADREDAT: "",
      LADREKZ: "",
      LADOPTIO: "2000",
      LADBEPKT: "1000",
      LADUSER: "",
    };
  }

  calendarLagerMinMaxBeforeShow(calendarReference, feld, min_datum, max_datum) {
    if (feld != null) {
      min_datum = null;
      max_datum = null;
    }

    calendarReference.instance.option({
      min: min_datum,
      max: max_datum
    });

    calendarReference.instance.refresh();
  }

  getServicePopupData(service) {
    this.spinnerService.show();

    if (this.haupttabelle_selectedRow == null) {
      this.spinnerService.hide();
      return;
    }

    let modus = service == null ? "NEW" : "EDIT";

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append(
      "firstRequest",
      this.addService_firstRequest == true ? "1" : "0"
    );

    if (service != null) {
      params = params.append("dienstleistung_json", JSON.stringify(service));
    }

    this.dataService
      .call("PlatztoolView", "getServicePopupData", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.addService_firstRequest) {
            this.services_kraftstoffarten = data.kraftstoffarten;
            this.services_rechnungskennzeichen = [...data.rechnungskennzeichen];
            this.services_betriebspunkte = data.betriebspunkte;
            this.addService_firstRequest = false;
          }

          if (modus == "EDIT") {
            let found = data.kundendienstleistungen.some(
              (data) => data.DLFOPTIO === service.DLFOPTIO
            );

            if (!found) {
              let temp = {
                value: service.DLFOPTIO,
                text: service.DILBEZ25 + "(" + service.DLFOPTIO + ")",
              };

              data.kundendienstleistungen.push(temp);
            }
          }

          let random_id =
            "dialog-add-services_" +
            this.currentFahrzeug.FZDREFNR +
            "_" +
            getRandomInt(1, 999999);

          let winbox = new WinBox(
            this.currentFahrzeug.FZDFGNR + " / " + this.currentFahrzeug.FZGTYP,
            {
              x: "center",
              fullscreen: false,
              y: "center",
              //  width: "50%",
              height: "70%",
              class: "winbox-primary no-full",

              onclose: () => {
                this.addservice_array = this.addservice_array.filter(function (
                  obj
                ) {
                  return obj.winbox_id !== random_id;
                });
              },
            }
          );
          let service_object;

          if (data.hasOwnProperty("service_object")) {
            service_object = data.service_object;
          } else {
            service_object = this.getNewDienstleistungObject();
            service_object.DLFMANDA = this.currentFahrzeug.FZDMANDA;
            service_object.DLFFIRMA = this.currentFahrzeug.FZDFIRMA;
            service_object.DLFREFNR = String(this.currentFahrzeug.FZDREFNR);
          }

          this.addservice_array.push({
            FZDMANDA: this.currentFahrzeug.FZDMANDA,
            FZDFIRMA: this.currentFahrzeug.FZDFIRMA,
            FZDREFNR: this.currentFahrzeug.FZDREFNR,
            winbox: winbox,
            modus: modus,
            winbox_id: random_id,
            dienstleistung: service_object,
            list_kundendienstleistungen: data.kundendienstleistungen,
            services_kunden: data.kunden,
          });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 40);
        }
      });
  }

  getSperrePopupData(sperre) {
    this.spinnerService.show();

    if (this.haupttabelle_selectedRow == null) {
      this.spinnerService.hide();
      return;
    }

    let modus = sperre == null ? "NEW" : "EDIT";

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZDTOUNR", this.currentFahrzeug.FZDTOUNR);

    if (sperre != null) {
      params = params.append("dienstleistung_json", JSON.stringify(sperre));
    }

    this.dataService
      .call("PlatztoolView", "getSperrePopupData", params)
      .subscribe((data) => {
        if (data != null) {
          let random_id =
            "dialog-add-sperre_" +
            this.currentFahrzeug.FZDREFNR +
            "_" +
            getRandomInt(1, 999999);

          let winbox = new WinBox(
            this.currentFahrzeug.FZDFGNR + " / " + this.currentFahrzeug.FZGTYP,
            {
              x: "center",
              fullscreen: false,
              y: "center",
              //  width: "50%",
              height: "55%",
              class: "winbox-primary no-full",

              onclose: () => {
                this.addsperre_array = this.addsperre_array.filter(function (
                  obj
                ) {
                  return obj.winbox_id !== random_id;
                });
              },
            }
          );
          let sperre_object;

          if (data.hasOwnProperty("service_object")) {
            sperre_object = data.service_object;
          } else {
            sperre_object = this.getNewSperreObject();
            sperre_object.FZHMANDA = this.currentFahrzeug.FZDMANDA;
            sperre_object.FZHFIRMA = this.currentFahrzeug.FZDFIRMA;
            sperre_object.FZHREFNR = String(this.currentFahrzeug.FZDREFNR);
          }

          this.addsperre_array.push({
            FZDMANDA: this.currentFahrzeug.FZDMANDA,
            FZDFIRMA: this.currentFahrzeug.FZDFIRMA,
            FZDREFNR: this.currentFahrzeug.FZDREFNR,
            winbox: winbox,
            modus: modus,
            winbox_id: random_id,
            sperre: sperre_object,
            list_sperrcodes: data.sperrcode_list,
          });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 40);
        }
      });
  }



  getAusstattungPopupData(sperre) {
    this.spinnerService.show();

    if (this.haupttabelle_selectedRow == null) {
      this.spinnerService.hide();
      return;
    }

    let modus = sperre == null ? "NEW" : "EDIT";

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);

    if (sperre != null) {
      params = params.append("dienstleistung_json", JSON.stringify(sperre));
    }

    this.dataService
      .call("PlatztoolView", "getAusstattungPopupData", params)
      .subscribe((data) => {
        if (data != null) {
          let random_id =
            "dialog-add-ausstattung_" +
            this.currentFahrzeug.FZDREFNR +
            "_" +
            getRandomInt(1, 999999);

          let winbox = new WinBox(
            this.currentFahrzeug.FZDFGNR + " / " + this.currentFahrzeug.FZGTYP,
            {
              x: "center",
              fullscreen: false,
              y: "center",
              //  width: "50%",
              height: "55%",
              class: "winbox-primary no-full",

              onclose: () => {
                this.addsausstattung_array = this.addsausstattung_array.filter(function (
                  obj
                ) {
                  return obj.winbox_id !== random_id;
                });
              },
            }
          );
          let sperre_object;

          if (data.hasOwnProperty("service_object")) {
            sperre_object = data.service_object;
          } else {
            sperre_object = {};
            sperre_object.FZHMANDA = this.currentFahrzeug.FZDMANDA;
            sperre_object.FZHFIRMA = this.currentFahrzeug.FZDFIRMA;
            sperre_object.FZHREFNR = String(this.currentFahrzeug.FZDREFNR);
          }

          this.addsausstattung_array.push({
            FZDMANDA: this.currentFahrzeug.FZDMANDA,
            FZDFIRMA: this.currentFahrzeug.FZDFIRMA,
            FZDREFNR: this.currentFahrzeug.FZDREFNR,
            winbox: winbox,
            modus: modus,
            winbox_id: random_id,
            sperre: sperre_object,
            list_sperrcodes: data.sperrcode_list,
          });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 40);
        }
      });
  }
  onShowDate(object, key) {
    if (object[key] == "01.01.0001") {
      object[key] = null;
    }
  }


  checkIfElementHasChildren(mbscFormGroup) {

    if (mbscFormGroup.element.nativeElement.getElementsByTagName('INPUT').length == 0) {
      return true;
    }

    return false;
  }

  getLagerPopupData(lager) {
    this.spinnerService.show();

    if (this.haupttabelle_selectedRow == null) {
      this.spinnerService.hide();
      return;
    }

    let modus = lager == null ? "NEW" : "EDIT";

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    params = params.append('standard_lagerdienstleistung', this.lager_standard_lagerdienstleistung);
    params = params.append('standard_lagerbetriebspunkt', this.lager_standard_lagerbetriebspunkt);


    if (lager != null) {
      params = params.append('lager_json', JSON.stringify(lager));
    }


    params = params.append('firstRequest', this.addLager_firstRequest == true ? "1" : "0");

    this.dataService.call('PlatztoolView', 'getLagerPopupData', params).subscribe((data) => {

      if (data != null) {
        if (this.addLager_firstRequest) {
          this.lager_betriebspunkte = data.lager_betriebspunkte;
          this.lager_standard_lagerdienstleistung = data.standard_lagerdienstleistung;
          this.lager_standard_lagerbetriebspunkt = data.standard_lagerbetriebspunkt;

          this.addLager_firstRequest = false;

          if (data.hasOwnProperty("lagereingang_tage")) {
            this.lager_maxdatum_lagereingangsdatum.setHours(((this.calcWorkingDays(new Date(), Number(data.lagereingang_tage)) - new Date().getTime()) / 1000 / 3600));
          }

          if (data.hasOwnProperty("lagerausgang_tage")) {
            this.lager_maxdatum_lagerausgangsdatum.setHours(((this.calcWorkingDays(new Date(), Number(data.lagerausgang_tage)) - new Date().getTime()) / 1000 / 3600));
          }
        }

        let random_id = "dialog-add-lager_" + this.currentFahrzeug.FZDREFNR + "_" + getRandomInt(1, 999999);

        let winbox = new WinBox(this.currentFahrzeug.FZDFGNR + " / " + this.currentFahrzeug.FZGTYP,
          {
            x: "center",
            fullscreen: false,
            y: "center",
            //  width: "50%",
            height: "70%",
            class: "winbox-primary no-full",

            onclose: () => {
              this.addlager_array = this.addlager_array.filter(function (obj) {
                return obj.winbox_id !== random_id;
              });
            }
          })

        let lager_object = this.getNewLagerObject();

        if (data.hasOwnProperty("lager_object")) {

          lager_object = data.lager_object;
          lager_object.LADHANBE = data.lager_object.LADHANBE == "1" ? true : false;

        } else {
          lager_object.LADMANDA = this.currentFahrzeug.FZDMANDA;
          lager_object.LADFIRMA = this.currentFahrzeug.FZDFIRMA;
          lager_object.LADREFNR = String(this.currentFahrzeug.FZDREFNR);
          lager_object.LADBEPKT = this.lager_standard_lagerbetriebspunkt;
          lager_object.LADOPTIO = this.lager_standard_lagerdienstleistung;
          lager_object.LADEIDAT = moment(new Date()).format('DD.MM.YYYY');
          //  this.lager_object.LADAUDAT = moment(new Date()).format('DD.MM.YYYY');

        }

        let lager_rechnungskunden = [...data.lager_kunden];

        // Deaktivieren bereits angelegte Kunden
        for (let kunde of data.lager_kunden) {
          if (data.aktive_lagerkunden.find(lager => lager.LADKNDNR === kunde.value)) {
            kunde.disabled = true;
          }
        }

        this.addlager_array.push({
          "FZDMANDA": this.currentFahrzeug.FZDMANDA,
          "FZDFIRMA": this.currentFahrzeug.FZDFIRMA,
          "FZDREFNR": this.currentFahrzeug.FZDREFNR,
          "winbox": winbox,
          "winbox_id": random_id,
          "lager": lager_object,
          "list_lagerdienstleistungen": data.lager_dienstleistungen,
          "lager_kunden": data.lager_kunden,
          "modus": modus,
          "aktive_lagerkunden": data.aktive_lagerkunden,
          "lager_rechnungskunden": lager_rechnungskunden
        });


        setTimeout(() => {
          winbox.mount(document.getElementById(random_id));
        }, 45);

        this.changeDetection.detectChanges();

      }
    })
  }




  getAdressenPopupData(
    manda: string,
    firma: string,
    refnr: any,
    title: string
  ) {
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("FZDMANDA", manda);
    params = params.append("FZDFIRMA", firma);
    params = params.append("FZDREFNR", refnr);

    this.dataService
      .call("PlatztoolView", "getAdressePopupData", params)
      .subscribe((data) => {
        if (data != null) {
          this.spinnerService.hide();

          let random_id =
            "dialog-adresse_" + refnr + "_" + getRandomInt(1, 999999);

          let winbox = new WinBox(title, {
            x: "center",
            fullscreen: false,
            y: "center",
            width: "65%",
            height: "70%",
            class: "winbox-primary no-full",

            onclose: () => {
              this.adressen_array = this.adressen_array.filter(function (obj) {
                return obj.winbox_id !== random_id;
              });
            },
          });



          this.adressen_array.push({
            FZDMANDA: manda,
            FZDFIRMA: firma,
            FZDREFNR: refnr,
            winbox: winbox,
            popup_dienstleistungen: null,
            popup_dienstleistungen_selected: null,
            popup_instance: null,
            winbox_id: random_id,
            adressdaten: data.adressen,
          });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 45);

          this.changeDetection.detectChanges();
        }
      });
  }


  setFzgUmbuchenZone(fzg_umbuchen: any) {
    fzg_umbuchen.fzg_info.REIHE_NEU = null;
    fzg_umbuchen.fzg_info.PLATZ_NEU = null;


    let params = new HttpParams();
    params = params.append("zone", fzg_umbuchen.fzg_info.ZONE_NEU);

    this.dataService
      .call("PlatztoolView", "getFzgUmbuchen_Reihe", params)
      .subscribe((data) => {
        if (data != null) {
          fzg_umbuchen.reihe_list = data.reihe_list;
        }
      });

  }


  executeFahrzeugUmbuchen(fzg_umbuchen: any) {

    if (fzg_umbuchen.fzg_info.ZONE_NEU == null || fzg_umbuchen.fzg_info.ZONE_NEU == undefined) {
      return;
    }

    let params = new HttpParams();
    params = params.append("referenz", fzg_umbuchen.fzg_info.FZDREFNR);
    params = params.append("neuZone", fzg_umbuchen.fzg_info.ZONE_NEU);
    params = params.append("neuReihe", fzg_umbuchen.fzg_info.REIHE_NEU == null ? "0" : fzg_umbuchen.fzg_info.REIHE_NEU);
    params = params.append("neuPlatz", fzg_umbuchen.fzg_info.PLATZ_NEU == null ? "0" : fzg_umbuchen.fzg_info.PLATZ_NEU);

    params = params.append("altZone", fzg_umbuchen.fzg_info.PLAZONE);
    params = params.append("altReihe", fzg_umbuchen.fzg_info.PLAREIHE);
    params = params.append("altPlatz", fzg_umbuchen.fzg_info.PLAPLATZ);


    this.dataService
      .call("PlatztoolView", "executeFahrzeugUmbuchen", params)
      .subscribe((data) => {
        if (data != null) {

          if (data.hasOwnProperty("success")) {
            fzg_umbuchen.modus = "1";
            this.refreshHaupttabelle();
            this.alertService.addToast_Success("Fahrzeugumbuchung", "Fahrzeugumbuchung erfolgreich durchgeführt");
            fzg_umbuchen.fzg_info.PLAZONE_NEU = data.zoneNeu;
            fzg_umbuchen.fzg_info.PLAREIHE_NEU = data.reiheNeu;
            fzg_umbuchen.fzg_info.PLAPLATZ_NEU = data.platzNeu;


          }
        }
      });

  }


  setFzgUmbuchenReihe(fzg_umbuchen: any) {
    fzg_umbuchen.fzg_info.PLATZ_NEU = null;

    let params = new HttpParams();
    params = params.append("zone", fzg_umbuchen.fzg_info.ZONE_NEU);
    params = params.append("reihe", fzg_umbuchen.fzg_info.REIHE_NEU);

    this.dataService
      .call("PlatztoolView", "getFzgUmbuchen_Platz", params)
      .subscribe((data) => {
        if (data != null) {
          fzg_umbuchen.platz_list = data.platz_list;
        }
      });

  }


  getFzgUmbuchenPopupData(
    manda: string,
    firma: string,
    refnr: any,
    title: string
  ) {
    this.spinnerService.show();
    // alert(title)
    let params = new HttpParams();
    params = params.append("FZDMANDA", manda);
    params = params.append("FZDFIRMA", firma);
    params = params.append("FZDREFNR", refnr);

    this.dataService
      .call("PlatztoolView", "getFzgUmbuchenPopupData", params)
      .subscribe((data) => {
        if (data != null) {
          this.spinnerService.hide();

          let random_id =
            "dialog-adresse_" + refnr + "_" + getRandomInt(1, 999999);

          let winbox = new WinBox(title, {
            x: "center",
            fullscreen: false,
            y: "center",
            width: "30%",
            height: "70%",
            class: "winbox-primary no-full",

            onclose: () => {
              this.fzgumbuchen_array = this.fzgumbuchen_array.filter(function (obj) {
                return obj.winbox_id !== random_id;
              });
            },
          });

          this.fzgumbuchen_array.push({
            FZDMANDA: manda,
            FZDFIRMA: firma,
            FZDREFNR: refnr,
            winbox: winbox,
            modus: "0",
            winbox_id: random_id,
            zone_list: data.zone_list,
            fzg_info: data.fzg_info,
            platz_list: [],
            reihe_list: []
          });


          //winbox.mount(document.getElementById(random_id));
          setTimeout(() => {
            // alert(random_id);
            winbox.mount(document.getElementById(random_id));
          }, 45);

          this.changeDetection.detectChanges();
        }
      });
  }





  getAddFzgPopUp() {
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("FZDMANDA", null);
    params = params.append("FZDFIRMA", null);
    params = params.append("FZDREFNR", null);

    this.dataService
      .call("PlatztoolView", "getAddFzgPopUp", params)
      .subscribe((data) => {
        if (data != null) {
          this.spinnerService.hide();

          let random_id =
            "dialog-fzg_add_" + "" + "_" + getRandomInt(1, 999999);

          let winbox = new WinBox(this.translate.instant("FAHRZEUG_NEUANLAGE"), {
            x: "center",
            fullscreen: false,
            y: "center",
            width: "65%",
            height: "80%",
            class: "winbox-primary no-full",

            onclose: () => {
              this.fzgadd_array = this.fzgadd_array.filter(function (obj) {
                return obj.winbox_id !== random_id;
              });
            },
          });
          //   alert(this.globalService.REF01.firma)
          this.fzgadd_array.push({
            object: {
              FZDFGNR: { value: '', felder: 'FZDFGNR', data_list: [] },
              FZDFIRMA: { value: this.globalService.REF01.firma, felder: 'FZDFIRMA', data_list: [{ "text": this.globalService.REF01.firma, "value": this.globalService.REF01.firma }] },
              FZDHERST: { value: '', felder: 'FZDHERST', data_list: [] },
              FZGTYPBE: { value: '', felder: 'FZGTYPBE', data_list: [] },
              FZRREKDN: { value: '', felder: 'FZRREKDN', data_list: [] },
              FZDRELAT: { value: '', felder: 'FZDRELAT', data_list: [] },
              FZDGEBIE: { value: '', felder: 'FZDGEBIE', data_list: [] },
              FZRRECKZ: { value: '', felder: 'FZRRECKZ', data_list: [] }
            },
            winbox: winbox,
            popup_dienstleistungen: null,
            popup_dienstleistungen_selected: null,
            popup_instance: null,
            winbox_id: random_id,
            adressdaten: this.getEmptyAdressdaten(),
          });
          //winbox.mount(document.getElementById(random_id));
          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 45);

          this.changeDetection.detectChanges();
        }
      });
  }

  getObjectAsFelderArray(obj) {
    return [{ felder: Object.values(obj) }];
  }

  getPaketePopupData(paket) {
    this.spinnerService.show();

    if (this.haupttabelle_selectedRow == null) {
      this.spinnerService.hide();
      return;
    }

    let modus = paket == null ? "NEW" : "EDIT";

    let params = new HttpParams();
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZGTYP", this.currentFahrzeug.FZGTYP);
    params = params.append("FZGTYPGR", this.currentFahrzeug.FZGTYPGR);
    params = params.append("FZGTYPKL", this.currentFahrzeug.FZGTYPKL);
    params = params.append("FZGNEUKZ", this.currentFahrzeug.FZGNEUKZ);
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    params = params.append(
      "firstRequest",
      this.addLager_firstRequest == true ? "1" : "0"
    );

    this.dataService
      .call("PlatztoolView", "getPaketePopupData", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.addLager_firstRequest) {
            this.services_rechnungskennzeichen = [...data.rechnungskennzeichen];
          }


          let random_id =
            "dialog-add-paket_" +
            this.currentFahrzeug.FZDREFNR +
            "_" +
            getRandomInt(1, 999999);

          let winbox = new WinBox(
            this.currentFahrzeug.FZDFGNR + " / " + this.currentFahrzeug.FZGTYP,
            {
              x: "center",
              fullscreen: false,
              y: "center",
              //  width: "50%",
              height: "65%",
              class: "winbox-primary no-full",

              onclose: () => {
                this.addpaket_array = this.addpaket_array.filter(function (
                  obj
                ) {
                  return obj.winbox_id !== random_id;
                });
              },
            }
          );

          let paket_object = this.getNewPaketObject();

          this.addpaket_array.push({
            FZDMANDA: this.currentFahrzeug.FZDMANDA,
            FZDFIRMA: this.currentFahrzeug.FZDFIRMA,
            FZDREFNR: this.currentFahrzeug.FZDREFNR,
            winbox: winbox,
            modus: modus,
            winbox_id: random_id,
            paket: paket_object,
            fahrzeug: this.getObjectAsArray(this.currentFahrzeug),
            list_pakete: data.list_pakete,
            pakete_kunden: data.kunden,
          });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 45);

          this.changeDetection.detectChanges();
        }
      });
  }

  calcWorkingDays(fromDate, days) {
    var count = 0;
    while (count < days) {
      fromDate.setDate(fromDate.getDate() + 1);
      if (fromDate.getDay() != 0 && fromDate.getDay() != 6)
        // Skip weekends
        count++;
    }
    return fromDate;
  }

  getObjectAsArray(object) {
    let fahrzeug_array = [];
    fahrzeug_array.push(object);
    return fahrzeug_array;
  }

  savePaket(addpaket) {
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("fzgs", JSON.stringify(addpaket.fahrzeug));
    params = params.append(
      "servicepakete",
      JSON.stringify(this.getObjectAsArray(addpaket.paket))
    );

    this.dataService
      .call("PlatztoolView", "savePaket", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          if (addpaket.winbox != null) {
            addpaket.winbox.close();
          }

          this.addpaket_array = this.addpaket_array.filter(function (obj) {
            return obj.winbox_id !== addpaket.winbox_id;
          });

          // this.get_Pakete();
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          this.set_HauptTabelle();
          //this.winbox_map.get(this.currentFahrzeug.FZDREFNR).close();
        }
      });
  }

  saveService(addservice) {
    this.spinnerService.show();

    let dienstleistung_temp = Object.assign({}, addservice.dienstleistung);

    for (let key in dienstleistung_temp) {
      if (dienstleistung_temp[key] instanceof Date) {
        dienstleistung_temp[key] = moment(dienstleistung_temp[key]).format(
          "DD.MM.YYYY"
        );
      }
    }

    dienstleistung_temp.DLFERSDA =
      dienstleistung_temp.DLFERSDA == null
        ? "01.01.0001"
        : dienstleistung_temp.DLFERSDA;
    dienstleistung_temp.DLFERLDA =
      dienstleistung_temp.DLFERLDA == null
        ? "01.01.0001"
        : dienstleistung_temp.DLFERLDA;
    dienstleistung_temp.DLFSEDAT =
      dienstleistung_temp.DLFSEDAT == null
        ? "01.01.0001"
        : dienstleistung_temp.DLFSEDAT;
    dienstleistung_temp.DLFS1DAT =
      dienstleistung_temp.DLFS1DAT == null
        ? "01.01.0001"
        : dienstleistung_temp.DLFS1DAT;
    dienstleistung_temp.DLFREDAT =
      dienstleistung_temp.DLFREDAT == null
        ? "01.01.0001"
        : dienstleistung_temp.DLFREDAT;

    let params = new HttpParams();
    params = params.append("FZDMANDA", addservice.FZDMANDA);
    params = params.append("FZDFIRMA", addservice.FZDFIRMA);
    params = params.append("FZDREFNR", addservice.FZDREFNR);
    params = params.append(
      "dienstleistung_json",
      JSON.stringify(dienstleistung_temp)
    );

    this.dataService
      .call("PlatztoolView", "saveService", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          if (addservice.winbox != null) {
            addservice.winbox.close();
          }

          this.addservice_array = this.addservice_array.filter(function (obj) {
            return obj.winbox_id !== addservice.winbox_id;
          });

          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          // this.get_Pakete();

          this.set_HauptTabelle();
          //this.winbox_map.get(this.currentFahrzeug.FZDREFNR).close();
        }
      });
  }

  checkIfServiceSpeichernButtonDisabled(dienstleistung) {
    if (
      dienstleistung.DLFOPTIO == "" ||
      dienstleistung.DLFBEPKT == "" ||
      dienstleistung.DLFRECKZ == "" ||
      dienstleistung.DLFAUKDN == "" ||
      dienstleistung.DLFREKDN == ""
    ) {
      return true;
    }

    if (dienstleistung.DITYP == "400") {
      if (dienstleistung.DLFKENDB == "" || dienstleistung.DLFLITER == "") {
        return true;
      }

      if (!isNumeric(dienstleistung.DLFLITER)) {
        return false;
      }
    }

    return false;
  }

  checkIfLagerSpeichernButtonDisabled(lager) {
    if (
      lager.LADKNDNR == "" ||
      lager.LADREKDN == "" ||
      lager.LADOPTIO == "" ||
      lager.LADBEPKT == "" ||
      lager.LADEIDAT == "01.01.0001" ||
      lager.LADEIDAT == null
    ) {
      return true;
    }

    return false;
  }

  checkIfSperreSpeichernButtonDisabled(sperre) {
    if (sperre.HOLSPCOD == "" || sperre.FZHVERU == "") {
      return true;
    }
    return false;
  }


  checkIfTerminSpeichernButtonDisabled(termin) {

    return false;
  }


  checkIfAddresseSpeichernButtonDisabled(adressdaten) {

    if (adressdaten?.ABSENDER_ACTIVE == false && adressdaten?.EMPFAENGER_ACTIVE == false &&
      adressdaten?.LIEFERUNG_ACTIVE == false) {
      return true;
    }

    return false;
  }

  set_lagerkunde(addlager) {

    this.getInputFilterKundeLager(addlager, null, "LADREKDN");

    // setTimeout(() => {

    // }, 500);
  }

  set_lagerbetriebspunkt(addlager) {
    this.getInputFilterLagerdienstleistungen(addlager, null);
  }

  saveLager(addlager) {
    let lager_temp = Object.assign({}, addlager.lager);

    for (let key in lager_temp) {
      if (lager_temp[key] instanceof Date) {
        lager_temp[key] = moment(lager_temp[key]).format("DD.MM.YYYY");
      }
    }

    lager_temp.LADHANBE = lager_temp.LADHANBE == true ? "1" : "0";
    lager_temp.LADEIDAT =
      lager_temp.LADEIDAT == null ? "01.01.0001" : lager_temp.LADEIDAT;
    lager_temp.LADAUDAT =
      lager_temp.LADAUDAT == null ? "01.01.0001" : lager_temp.LADAUDAT;
    lager_temp.LADSEDAT =
      lager_temp.LADSEDAT == null ? "01.01.0001" : lager_temp.LADSEDAT;
    lager_temp.LADS1DAT =
      lager_temp.LADS1DAT == null ? "01.01.0001" : lager_temp.LADS1DAT;
    lager_temp.LADBEDAT =
      lager_temp.LADBEDAT == null ? "01.01.0001" : lager_temp.LADBEDAT;
    lager_temp.LADREDAT =
      lager_temp.LADREDAT == null ? "01.01.0001" : lager_temp.LADREDAT;

    let params = new HttpParams();
    params = params.append("FZDMANDA", addlager.FZDMANDA);
    params = params.append("FZDFIRMA", addlager.FZDFIRMA);
    params = params.append("FZDREFNR", addlager.FZDREFNR);
    params = params.append("lager_json", JSON.stringify(lager_temp));

    this.dataService
      .call("PlatztoolView", "saveLager", params)
      .subscribe((data) => {
        if (data != null) {
          if (addlager.winbox != null) {
            addlager.winbox.close();
          }

          this.addlager_array = this.addlager_array.filter(function (obj) {
            return obj.winbox_id !== addlager.winbox_id;
          });

          this.set_HauptTabelle();
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          // this.get_Pakete();
        }
      });
  }

  saveSperre(addsperre) {


    let sperre_temp = Object.assign({}, addsperre.sperre);

    for (let key in sperre_temp) {
      if (sperre_temp[key] instanceof Date) {
        sperre_temp[key] = moment(sperre_temp[key]).format("DD.MM.YYYY");
      }
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", sperre_temp.FZDMANDA);
    params = params.append("FZDFIRMA", sperre_temp.FZDFIRMA);
    params = params.append("FZDREFNR", sperre_temp.FZDREFNR);
    params = params.append("sperre_json", JSON.stringify(sperre_temp));

    this.dataService
      .call("PlatztoolView", "saveSperre", params)
      .subscribe((data) => {
        if (data != null) {
          if (addsperre.winbox != null) {
            addsperre.winbox.close();
          }

          this.addsperre_array = this.addsperre_array.filter(function (obj) {
            return obj.winbox_id !== addsperre.winbox_id;
          });

          this.set_HauptTabelle();
          this.get_Sperren();
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          //this.set_HauptTabelle();
        }
      });
  }


  saveAusstattung(addsperre) {
    let sperre_temp = Object.assign({}, addsperre.sperre);

    for (let key in sperre_temp) {
      if (sperre_temp[key] instanceof Date) {
        sperre_temp[key] = moment(sperre_temp[key]).format("DD.MM.YYYY");
      }
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", sperre_temp.FZDMANDA);
    params = params.append("FZDFIRMA", sperre_temp.FZDFIRMA);
    params = params.append("FZDREFNR", sperre_temp.FZDREFNR);
    params = params.append("ausstattung_json", JSON.stringify(sperre_temp));

    this.dataService
      .call("PlatztoolView", "saveAusstattung", params)
      .subscribe((data) => {
        if (data != null) {
          if (addsperre.winbox != null) {
            addsperre.winbox.close();
          }

          this.addsperre_array = this.addsperre_array.filter(function (obj) {
            return obj.winbox_id !== addsperre.winbox_id;
          });

          this.set_HauptTabelle();
          this.get_Sperren();
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          this.get_Ausstattung();
          //this.set_HauptTabelle();
        }
      });
  }



  erledigeService(nodeArray) {
    let params = new HttpParams();

    params = params.append("nodeArray", encodeURIComponent(JSON.stringify(nodeArray)));

    this.dataService
      .call("PlatztoolView", "erledigeService", params)
      .subscribe((data) => {
        if (data != null) {
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          // this.get_Pakete();
        }
      });
  }

  popupFzgList_loescheElement(params, object, type) {
    if (params == null) {
      object.vehicles_array = [];
    } else {
      let refnr = params.node.data.hasOwnProperty("FZDREFNR") ? params.node.data["FZDREFNR"] : params.node.data["REFNR"];
      const index = object.vehicles_array.findIndex(
        (obj) => obj.FZDREFNR === refnr
      );

      if (index > -1) {
        object.vehicles_array.splice(index, 1);
      }
    }

    switch (type) {
      case "SERVICE": {
        this.getServiceFzgListPopUp();
        break;
      }

      case "LAGER": {
        this.getLagerFzgListPopUp();
        break;
      }

      case "SPERRE": {
        this.getSperreFzgListPopUp();
        break;
      }

      case "TERMIN": {
        this.getTerminFzgListPopUp();
        break;
      }

      case "ADRESSE": {
        this.getAddressFzgListPopUp();
        break;
      }
    }
  }

  loeschenServiceLager(serviceArray, lagerArray, loeschkz) {
    let params = new HttpParams();

    params = params.append("nodeArray", encodeURIComponent(JSON.stringify(serviceArray != null ? serviceArray : lagerArray)));
    params = params.append("indikator", serviceArray != null ? "SERVICE" : "LAGER");
    params = params.append("loekz", loeschkz);

    this.dataService
      .call("PlatztoolView", "loeschenServiceLager", params)
      .subscribe((data) => {

        if (data != null) {
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          this.set_HauptTabelle();
          //this.get_Pakete();
        }
      });
  }

  sperrenFreigebenLoeschen(nodeData, indikator) {
    let params = new HttpParams();

    params = params.append("sperre_json", encodeURIComponent(JSON.stringify(nodeData)));
    params = params.append("indikator", indikator);

    this.dataService
      .call("PlatztoolView", "sperreFreigebenLoeschen", params)
      .subscribe((data) => {
        if (data != null) {

          this.get_Sperren();
          this.set_HauptTabelle();
        }
      });
  }

  ausstattungLoeschen(nodeData) {
    let params = new HttpParams();

    params = params.append("ausstattung_json", encodeURIComponent(JSON.stringify(nodeData)));

    this.dataService
      .call("PlatztoolView", "ausstattungLoeschen", params)
      .subscribe((data) => {
        if (data != null) {

          this.get_Ausstattung();
          this.set_HauptTabelle();
        }
      });
  }



  popupFzgList_Save(object, type) {
    object.modus = "1";

    object.lock_footer = true;

    setTimeout(() => {
      object.lock_footer = false;
    }, 3200);

    switch (type) {
      case "SERVICE": {
        this.getServiceFzgListPopUp();
        break;
      }

      case "LAGER": {
        this.getLagerFzgListPopUp();
        break;
      }

      case "SPERRE": {
        this.getSperreFzgListPopUp();
        break;
      }

      case "TERMIN": {
        this.getTerminFzgListPopUp();
        break;
      }


      case "ADRESSE": {
        this.getAddressFzgListPopUp();
        break;
      }

    }
  }

  popupFzgList_closeWinbox(object) {
    object.winbox.close();
  }

  getServiceFzgListPopUp() {
    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length > 0) {

      let FZDEMPHA = selectedRows[0].FZDEMPHA;
      let FZDEMPKD = selectedRows[0].FZDEMPKD;
      let FZDABSHA = selectedRows[0].FZDABSHA;
      let FZDABSKD = selectedRows[0].FZDABSKD;


      if (this.fzglist_addservice_object.vehicles_array.length == 0) {
        for (let row of selectedRows) {

          if (FZDEMPHA != row.FZDEMPHA ||
            FZDEMPKD != row.FZDEMPKD ||
            FZDABSHA != row.FZDABSHA ||
            FZDABSKD != row.FZDABSKD) {
            return this.alertService.addToast_Info("Info", "Die ausgewählten Fahrzeuge müssen den gleichen Absender/Empfänger haben!");
          }
        }

      }

      if (this.fzglist_addservice_object.vehicles_array.length > 0) {

        if (FZDEMPHA != this.fzglist_addservice_object.vehicles_array[0].FZDEMPHA ||
          FZDEMPKD != this.fzglist_addservice_object.vehicles_array[0].FZDEMPKD ||
          FZDABSHA != this.fzglist_addservice_object.vehicles_array[0].FZDABSHA ||
          FZDABSKD != this.fzglist_addservice_object.vehicles_array[0].FZDABSKD) {
          return this.alertService.addToast_Info("Info", "Die ausgewählten Fahrzeuge müssen den gleichen Absender/Empfänger haben!");
        }

      }
    }

    this.fzglist_addservice_object.active = true;

    this.fzglist_addservice_object.FZDMANDA = "";
    this.fzglist_addservice_object.FZDFIRMA = "";

    if (selectedRows.length > 500) {
      this.alertService.addToast_Error(
        "Fehler",
        "Maximal 500 Fahrzeuge auswählen"
      );
      return;
    }

    this.spinnerService.show();

    selectedRows.forEach((selectedRow) => {
      const checkFahrzeugExist = (obj) => obj.FZDREFNR === selectedRow.FZDREFNR;

      if (
        !this.fzglist_addservice_object.vehicles_array.some(checkFahrzeugExist)
      ) {
        this.fzglist_addservice_object.vehicles_array.push({
          FZDMANDA: selectedRow.FZDMANDA,
          FZDFIRMA: selectedRow.FZDFIRMA,
          FZDREFNR: selectedRow.FZDREFNR,
          FZDABSKD: selectedRow.FZDABSKD,
          FZDABSHA: selectedRow.FZDABSHA,
          FZDEMPKD: selectedRow.FZDEMPKD,
          FZDEMPHA: selectedRow.FZDEMPHA
        });
      }

      if (this.fzglist_addservice_object.FZDMANDA == "") {
        this.fzglist_addservice_object.FZDMANDA = selectedRow.FZDMANDA;
        this.fzglist_addservice_object.FZDFIRMA = selectedRow.FZDFIRMA;
      }
    });

    this.fzglist_addservice_object.vehicles_string = "";

    for (let fzg_object of this.fzglist_addservice_object.vehicles_array) {
      this.fzglist_addservice_object.vehicles_string +=
        fzg_object.FZDMANDA +
        fzg_object.FZDFIRMA +
        fzg_object.FZDREFNR.toString().padStart(10, "0");
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.fzglist_addservice_object.FZDMANDA);
    params = params.append("FZDFIRMA", this.fzglist_addservice_object.FZDFIRMA);
    params = params.append("modus", this.fzglist_addservice_object.modus);
    params = params.append(
      "selected_vehicles_string",
      this.fzglist_addservice_object.vehicles_string
    );
    params = params.append(
      "dienstleistung_json",
      JSON.stringify(this.fzglist_addservice_object.dienstleistung)
    );
    params = params.append(
      "firstRequest",
      this.fzglist_addservice_object.firstRequest == true ? "1" : "0"
    );

    this.dataService
      .call("PlatztoolView", "getServiceFzgListPopUp", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          for (let columndef of data.fzg_table.columndef) {
            if (columndef.type == "euDateColumn") {
              columndef.valueFormatter = euCellRenderer;
            }

            if (columndef.field.includes("HERST")) {
              columndef.maxWidth = 90;
            }

            if (
              columndef.field == "STATTX" &&
              this.fzglist_addservice_object.modus == "0"
            ) {
              columndef.hide = true;
            } else {
              columndef.hide = false;
            }
          }
          this.addServiceFzgListGrid_columnDefs = data.fzg_table.columndef;
          this.addServiceFzgListGrid.api.setRowData(data.fzg_table.rowdata);
          this.addServiceFzgListGrid.api.setHeaderHeight(23);

          if (this.fzglist_addservice_object.firstRequest) {
            this.fzglist_addservice_object.firstRequest = false;
            this.fzglist_addservice_object.list_dienstleistungen =
              data.list_dienstleistungen;
            this.fzglist_addservice_object.services_kunden = data.kunden;
            this.fzglist_addservice_object.rechnungskennzeichen =
              data.rechnungskennzeichen;

            this.fzglist_addservice_object.firstRequest = false;

          }

          setTimeout(() => {
            this.addServiceFzgListGrid.api.sizeColumnsToFit();
          }, 200);

          if (this.fzglist_addservice_object.winbox == null) {
            this.fzglist_addservice_object.winbox = new WinBox("XXX", {
              x: "center",
              fullscreen: false,
              y: "center",
              width: "70%",
              height: "75%",
              class: "winbox-primary no-full",
              mount: document.getElementById("fzglist-addservice-winbox"), // .cloneNode(true)
              onclose: () => {
                if (this.fzglist_addservice_object.modus == "1") {
                  this.fzglist_addservice_object.dienstleistung =
                    this.getNewDienstleistungObject();
                  this.fzglist_addservice_object.modus = "0";

                  this.set_HauptTabelle();
                  // this.get_Pakete();
                  this.get_Dienstleistungen();
                  this.get_Lager_Dienstleistungen();

                  this.fzglist_addservice_object.active = false;
                  this.fzglist_addservice_object.firstRequest = true;
                }

                this.fzglist_addservice_object.dienstleistung =
                    this.getNewDienstleistungObject();

                this.fzglist_addservice_object.winbox = null;
                this.fzglist_addservice_object.vehicles_array = [];
              },
            });
          }

          this.setWinboxTitleFzgList(
            this.fzglist_addservice_object,
            this.addServiceFzgListGrid,
            "Fahrzeuge - Service"
          );
          this.haupttabelleGrid.api.deselectAll();
        }
      });
  }


  checkFelderPlausi(feld, tab, aktion: string) {

    if (feld) {
      const all_ref = feld.all_ref;
      if (all_ref != "") {
        const A = all_ref.split(";");
        if (A[0] == "FRONTEND") {
          if (A[1] == "SETVALUE") {
            let ref = this.sucheFelderRef(A[2], tab.content);
            if (ref != null) {
              let result = feld.data_list.filter((obj) => {
                return obj.value === feld.value;
              });
              let text = result[0].text.split("]")[0];
              ref.value = text.substring(1)
              return null;
            }
          }
          return null;
        }
      }
    }

    if (!(tab.checkFelderPlausi))
      return;

    let callback = (data_callback) => {
      if (data_callback.list && data_callback.list.length > 0) {
        for (const key in data_callback.list) {
          let object = data_callback.list[key];

          // checkFelderPlausiTyp -> disabled, required, set or clear 

          let checkFelderPlausiTyp = object.checkFelderPlausiTyp;

          if (checkFelderPlausiTyp == null) {
            return;
          }

          if (checkFelderPlausiTyp == 'set') {
            for (let feld_obj of object.feldname_value_list) {
              let feld_ref = this.sucheFelderRef(feld_obj.feldname, tab.content);

              feld_ref.value = feld_obj.value;
              feld_ref.data_list = [];

              if (feld_obj.value != null && feld_obj.value.toString().length > 0) {
            //    alert("22");
                const newItem = { text: feld_obj.description, value: feld_obj.value };
                feld_ref.data_list.push(newItem);
              }

              //   alert(feld_ref.felder)

              this.execute_f4_function_init(
                null,
                feld_ref.felder,
                "list_f4",
                feld_ref,
                tab
              );
            }
          }

          if (object.felder) {
            for (const key1 in object.felder) {

              let ref = this.sucheFelderRef(key1, tab.content);

              if (ref != null) {
                ref[checkFelderPlausiTyp] = object.felder[key1];

                if (ref.disabled || (!ref.visible) || ref.clear) {
                  if (ref.typ == "I" || ref.typ == "O") {
                    ref.value = 0;
                  } else if (ref.typ == "D") {
                  } else if (ref.typ == "T") {
                  } else {
                    ref.value = '';
                  }


                  if (ref.hasOwnProperty("data_list")) {
                    // alert(444)
                    ref.data_list = [];
                  }


                }
              }
            }
          }
        }
      }
    };

    let feldParam = null;
    if (feld) {
      feldParam = feld.felder;
    }

    this.executeAktionAufServerAllFunc(
      tab.tabelle_id,
      "all",
      "checkFelderPlausi",
      aktion,
      feldParam,
      JSON.stringify(tab),
      callback
    );
  }


  executeAktionAufServerAllFunc(
    tabelleName: string,
    aktion: string,
    felder: string,
    value_key: string,
    filtertext: string,
    json: string,
    callback
  ) {
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tabelleName);
    params = params.append("value_key", value_key);
    params = params.append("filtertext", filtertext);
    params = params.append("felder", felder);
    params = params.append("json", json);

    this.dataService
      .call("PL0100CView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
        if (data != null) {
          if (callback) {
            callback(data);
          }
        }
      });
  }

  getLagerFzgListPopUp() {
    this.fzglist_addlager_object.active = true;

    this.fzglist_addlager_object.FZDMANDA = "";
    this.fzglist_addlager_object.FZDFIRMA = "";

    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length > 500) {
      this.alertService.addToast_Error(
        "Fehler",
        "Maximal 500 Fahrzeuge auswählen"
      );
      return;
    }

    this.spinnerService.show();

    selectedRows.forEach((selectedRow) => {
      const checkFahrzeugExist = (obj) => obj.FZDREFNR === selectedRow.FZDREFNR;

      if (
        !this.fzglist_addlager_object.vehicles_array.some(checkFahrzeugExist)
      ) {
        this.fzglist_addlager_object.vehicles_array.push({
          FZDMANDA: selectedRow.FZDMANDA,
          FZDFIRMA: selectedRow.FZDFIRMA,
          FZDREFNR: selectedRow.FZDREFNR,
        });
      }

      if (this.fzglist_addlager_object.FZDMANDA == "") {
        this.fzglist_addlager_object.FZDMANDA = selectedRow.FZDMANDA;
        this.fzglist_addlager_object.FZDFIRMA = selectedRow.FZDFIRMA;
      }
    });

    this.fzglist_addlager_object.vehicles_string = "";

    for (let fzg_object of this.fzglist_addlager_object.vehicles_array) {
      this.fzglist_addlager_object.vehicles_string +=
        fzg_object.FZDMANDA +
        fzg_object.FZDFIRMA +
        fzg_object.FZDREFNR.toString().padStart(10, "0");
    }

    let lager_temp = Object.assign({}, this.fzglist_addlager_object.lager);

    for (let key in lager_temp) {
      if (lager_temp[key] instanceof Date) {
        lager_temp[key] = moment(lager_temp[key]).format("DD.MM.YYYY");
      }
    }

    lager_temp.LADEIDAT =
      lager_temp.LADEIDAT == null ? "01.01.0001" : lager_temp.LADEIDAT;
    lager_temp.LADAUDAT =
      lager_temp.LADAUDAT == null ? "01.01.0001" : lager_temp.LADAUDAT;
    lager_temp.LADSEDAT =
      lager_temp.LADSEDAT == null ? "01.01.0001" : lager_temp.LADSEDAT;
    lager_temp.LADS1DAT =
      lager_temp.LADS1DAT == null ? "01.01.0001" : lager_temp.LADS1DAT;
    lager_temp.LADBEDAT =
      lager_temp.LADBEDAT == null ? "01.01.0001" : lager_temp.LADBEDAT;
    lager_temp.LADREDAT =
      lager_temp.LADREDAT == null ? "01.01.0001" : lager_temp.LADREDAT;

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.fzglist_addlager_object.FZDMANDA);
    params = params.append("FZDFIRMA", this.fzglist_addlager_object.FZDFIRMA);
    params = params.append("modus", this.fzglist_addlager_object.modus);
    params = params.append(
      "selected_vehicles_string",
      this.fzglist_addlager_object.vehicles_string
    );
    params = params.append("lager_json", JSON.stringify(lager_temp));
    params = params.append(
      "firstRequest",
      this.fzglist_addlager_object.firstRequest == true ? "1" : "0"
    );
    this.spinnerService.show();

    this.dataService
      .call("PlatztoolView", "getLagerFzgListPopUp", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          for (let columndef of data.fzg_table.columndef) {
            if (columndef.type == "euDateColumn") {
              columndef.valueFormatter = euCellRenderer;
            }

            if (columndef.field.includes("HERST")) {
              columndef.maxWidth = 90;
            }

            if (
              columndef.field == "STATTX" &&
              this.fzglist_addlager_object.modus == "0"
            ) {
              columndef.hide = true;
            } else {
              columndef.hide = false;
            }
          }

          this.addLagerFzgListGrid_columnDefs = data.fzg_table.columndef;

          this.addLagerFzgListGrid.api.setRowData(data.fzg_table.rowdata);
          this.addLagerFzgListGrid.api.setHeaderHeight(23);

          if (this.fzglist_addlager_object.firstRequest) {
            this.fzglist_addlager_object.firstRequest = false;

            if (data.hasOwnProperty("lagereingang_tage")) {
              this.fzglist_addlager_object.lager_maxdatum_lagereingangsdatum.setHours(
                (this.calcWorkingDays(
                  new Date(),
                  Number(data.lagereingang_tage)
                ) -
                  new Date().getTime()) /
                1000 /
                3600
              );
            }

            if (data.hasOwnProperty("lagerausgang_tage")) {
              this.fzglist_addlager_object.lager_maxdatum_lagerausgangsdatum.setHours(
                (this.calcWorkingDays(
                  new Date(),
                  Number(data.lagerausgang_tage)
                ) -
                  new Date().getTime()) /
                1000 /
                3600
              );
            }

            this.fzglist_addlager_object.lager_betriebspunkte = [
              ...data.lager_betriebspunkte,
            ];
            this.fzglist_addlager_object.list_lagerdienstleistungen = [
              ...data.lager_dienstleistungen,
            ];

            setTimeout(() => {
              this.fzglist_addlager_object.lager.LADBEPKT =
                data.standard_lagerbetriebspunkt;
              this.fzglist_addlager_object.lager.LADOPTIO =
                data.standard_lagerdienstleistung;
              this.fzglist_addlager_object.lager.LADEIDAT = moment(
                new Date()
              ).format("DD.MM.YYYY");
            }, 250);
          }

          setTimeout(() => {
            this.addLagerFzgListGrid.api.sizeColumnsToFit();
          }, 200);

          if (this.fzglist_addlager_object.winbox == null) {
            this.fzglist_addlager_object.winbox = new WinBox("XXX", {
              x: "center",
              fullscreen: false,
              y: "center",
              width: "75%",
              height: "80%",
              class: "winbox-primary no-full",
              mount: document.getElementById("fzglist-addlager-winbox"), // .cloneNode(true)
              onclose: () => {
                if (this.fzglist_addlager_object.modus == "1") {
                  this.fzglist_addlager_object.lager = this.getNewLagerObject();
                  this.fzglist_addlager_object.modus = "0";

                  this.set_HauptTabelle();
                  // this.get_Pakete();
                  this.get_Dienstleistungen();
                  this.get_Lager_Dienstleistungen();

                  this.fzglist_addlager_object.active = false;
                  this.fzglist_addlager_object.firstRequest = true;
                }

                this.fzglist_addlager_object.winbox = null;
                this.fzglist_addlager_object.vehicles_array = [];
              },
            });
          }

          this.setWinboxTitleFzgList(
            this.fzglist_addlager_object,
            this.addLagerFzgListGrid,
            "Fahrzeuge - Lager"
          );
          this.haupttabelleGrid.api.deselectAll();
        }
      });
  }

  getSperreFzgListPopUp() {
    this.fzglist_addsperre_object.active = true;

    this.fzglist_addsperre_object.FZDMANDA = "";
    this.fzglist_addsperre_object.FZDFIRMA = "";

    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length > 500) {
      this.alertService.addToast_Error(
        "Fehler",
        "Maximal 500 Fahrzeuge auswählen"
      );
      return;
    }

    this.spinnerService.show();

    selectedRows.forEach((selectedRow) => {
      const checkFahrzeugExist = (obj) => obj.FZDREFNR === selectedRow.FZDREFNR;

      if (
        !this.fzglist_addsperre_object.vehicles_array.some(checkFahrzeugExist)
      ) {
        this.fzglist_addsperre_object.vehicles_array.push({
          FZDMANDA: selectedRow.FZDMANDA,
          FZDFIRMA: selectedRow.FZDFIRMA,
          FZDREFNR: selectedRow.FZDREFNR,
          FZDHERST: selectedRow.FZDHERST,
        });
      }

      if (this.fzglist_addsperre_object.FZDMANDA == "") {
        this.fzglist_addsperre_object.FZDMANDA = selectedRow.FZDMANDA;
        this.fzglist_addsperre_object.FZDFIRMA = selectedRow.FZDFIRMA;
      }
    });

    this.fzglist_addsperre_object.vehicles_string = "";

    let hersteller_list = [];

    for (let fzg_object of this.fzglist_addsperre_object.vehicles_array) {
      if (!hersteller_list.includes(fzg_object.FZDHERST)) {
        hersteller_list.push(fzg_object.FZDHERST);
      }
      this.fzglist_addsperre_object.vehicles_string +=
        fzg_object.FZDMANDA +
        fzg_object.FZDFIRMA +
        fzg_object.FZDREFNR.toString().padStart(10, "0") +
        fzg_object.FZDHERST;
    }

    let hersteller_list_string = "";

    hersteller_list.forEach((hersteller, idx, array) => {
      if (idx === array.length - 1) {
        hersteller_list_string += "'" + hersteller + "'";
      } else {
        hersteller_list_string += "'" + hersteller + "', ";
      }
    });

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.fzglist_addsperre_object.FZDMANDA);
    params = params.append("FZDFIRMA", this.fzglist_addsperre_object.FZDFIRMA);
    params = params.append("modus", this.fzglist_addsperre_object.modus);
    params = params.append(
      "selected_vehicles_string",
      this.fzglist_addsperre_object.vehicles_string
    );
    params = params.append(
      "sperre_json",
      JSON.stringify(this.fzglist_addsperre_object.sperre)
    );
    params = params.append("hersteller_list", hersteller_list_string);
    params = params.append(
      "firstRequest",
      this.fzglist_addsperre_object.firstRequest == true ? "1" : "0"
    );

    this.dataService
      .call("PlatztoolView", "getSperreFzgListPopUp", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          for (let columndef of data.fzg_table.columndef) {
            if (columndef.type == "euDateColumn") {
              columndef.valueFormatter = euCellRenderer;
            }

            if (columndef.field.includes("HERST")) {
              columndef.maxWidth = 90;
            }

            if (
              columndef.field == "STATTX" &&
              this.fzglist_addsperre_object.modus == "0"
            ) {
              columndef.hide = true;
            } else {
              columndef.hide = false;
            }
          }

          this.addSperreFzgListGrid_columnDefs = data.fzg_table.columndef;
          this.addSperreFzgListGrid.api.setRowData(data.fzg_table.rowdata);
          this.addSperreFzgListGrid.api.setHeaderHeight(23);

          this.fzglist_addsperre_object.list_sperrcodes = data.sperrcode_list;

          if (this.fzglist_addsperre_object.firstRequest) {
            this.fzglist_addsperre_object.firstRequest = false;
          }

          setTimeout(() => {
            this.addSperreFzgListGrid.api.sizeColumnsToFit();
          }, 200);

          if (this.fzglist_addsperre_object.winbox == null) {
            this.fzglist_addsperre_object.winbox = new WinBox("XXX", {
              x: "center",
              fullscreen: false,
              y: "center",
              width: "75%",
              height: "80%",
              class: "winbox-primary no-full",
              mount: document.getElementById("fzglist-addsperre-winbox"), // .cloneNode(true)
              onclose: () => {
                if (this.fzglist_addsperre_object.modus == "1") {
                  this.fzglist_addsperre_object.sperre =
                    this.getNewSperreObject();
                  this.fzglist_addsperre_object.modus = "0";

                  this.set_HauptTabelle();
                  //  this.get_Pakete();
                  this.get_Dienstleistungen();
                  this.get_Lager_Dienstleistungen();

                  this.fzglist_addsperre_object.active = false;
                  this.fzglist_addsperre_object.firstRequest = true;
                }

                this.fzglist_addsperre_object.sperre =
                    this.getNewSperreObject();

                this.fzglist_addsperre_object.winbox = null;
                this.fzglist_addsperre_object.vehicles_array = [];
              },
            });
          }

          this.setWinboxTitleFzgList(
            this.fzglist_addsperre_object,
            this.addSperreFzgListGrid,
            "Fahrzeuge - Sperre"
          );
          this.haupttabelleGrid.api.deselectAll();
        }
      });
  }



  getTerminFzgListPopUp() {
    this.fzglist_changetermin_object.active = true;

    this.fzglist_changetermin_object.FZDMANDA = "";
    this.fzglist_changetermin_object.FZDFIRMA = "";

    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length > 500) {
      this.alertService.addToast_Error(
        "Fehler",
        "Maximal 500 Fahrzeuge auswählen"
      );
      return;
    }

    this.spinnerService.show();

    selectedRows.forEach((selectedRow) => {
      const checkFahrzeugExist = (obj) => obj.FZDREFNR === selectedRow.FZDREFNR;

      if (
        !this.fzglist_changetermin_object.vehicles_array.some(checkFahrzeugExist)
      ) {
        this.fzglist_changetermin_object.vehicles_array.push({
          FZDMANDA: selectedRow.FZDMANDA,
          FZDFIRMA: selectedRow.FZDFIRMA,
          FZDREFNR: selectedRow.FZDREFNR,
          FZDHERST: selectedRow.FZDHERST,
        });
      }

      if (this.fzglist_changetermin_object.FZDMANDA == "") {
        this.fzglist_changetermin_object.FZDMANDA = selectedRow.FZDMANDA;
        this.fzglist_changetermin_object.FZDFIRMA = selectedRow.FZDFIRMA;
      }
    });

    this.fzglist_changetermin_object.vehicles_string = "";

    for (let fzg_object of this.fzglist_changetermin_object.vehicles_array) {

      this.fzglist_changetermin_object.vehicles_string +=
        fzg_object.FZDMANDA +
        fzg_object.FZDFIRMA +
        fzg_object.FZDREFNR.toString().padStart(10, "0");
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.fzglist_changetermin_object.FZDMANDA);
    params = params.append("FZDFIRMA", this.fzglist_changetermin_object.FZDFIRMA);
    params = params.append("modus", this.fzglist_changetermin_object.modus);

    let termindatum = moment(this.fzglist_changetermin_object.TERMINDATUM);

    params = params.append("termindatum", termindatum.format("DD.MM.YYYY"));
    params = params.append("terminzeit", termindatum.format("hh:mm:ss"));

    params = params.append(
      "selected_vehicles_string",
      this.fzglist_changetermin_object.vehicles_string
    );

    params = params.append(
      "firstRequest",
      this.fzglist_changetermin_object.firstRequest == true ? "1" : "0"
    );

    this.dataService
      .call("PlatztoolView", "getTerminFzgListPopUp", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          for (let columndef of data.fzg_table.columndef) {
            if (columndef.type == "euDateColumn") {
              columndef.valueFormatter = euCellRenderer;
            }

            if (columndef.field.includes("HERST")) {
              columndef.maxWidth = 90;
            }

            if (
              columndef.field == "STATTX" &&
              this.fzglist_changetermin_object.modus == "0"
            ) {
              columndef.hide = true;
            } else {
              columndef.hide = false;
            }
          }

          this.changeTerminFzgListGrid_columnDefs = data.fzg_table.columndef;
          this.changeTerminFzgListGrid.api.setRowData(data.fzg_table.rowdata);
          this.changeTerminFzgListGrid.api.setHeaderHeight(23);

          if (this.fzglist_changetermin_object.firstRequest) {
            this.fzglist_changetermin_object.firstRequest = false;
          }

          setTimeout(() => {
            this.changeTerminFzgListGrid.api.sizeColumnsToFit();
          }, 200);

          if (this.fzglist_changetermin_object.winbox == null) {
            this.fzglist_changetermin_object.winbox = new WinBox("XXX", {
              x: "center",
              fullscreen: false,
              y: "center",
              width: "75%",
              height: "80%",
              class: "winbox-primary no-full",
              mount: document.getElementById("fzglist-changetermin-winbox"), // .cloneNode(true)
              onclose: () => {
                if (this.fzglist_changetermin_object.modus == "1") {
                  /*   this.fzglist_changetermin_object.sperre =
                       this.getNewSperreObject();
                    */
                  this.fzglist_changetermin_object.modus = "0";

                  this.set_HauptTabelle();
                  // this.get_Pakete();
                  this.get_Dienstleistungen();
                  this.get_Lager_Dienstleistungen();

                  this.fzglist_changetermin_object.active = false;
                  this.fzglist_changetermin_object.firstRequest = true;
                }

                this.fzglist_changetermin_object.winbox = null;
                this.fzglist_changetermin_object.vehicles_array = [];
              },
            });
          }

          this.setWinboxTitleFzgList(
            this.fzglist_changetermin_object,
            this.changeTerminFzgListGrid,
            "Fahrzeuge - Termin"
          );
          this.haupttabelleGrid.api.deselectAll();
        }
      });
  }





  getAddressFzgListPopUp() {
    this.fzglist_changeaddress_object.active = true;

    this.fzglist_changeaddress_object.FZDMANDA = "";
    this.fzglist_changeaddress_object.FZDFIRMA = "";

    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length > 500) {
      this.alertService.addToast_Error(
        "Fehler",
        "Maximal 500 Fahrzeuge auswählen"
      );
      return;
    }

    this.spinnerService.show();

    selectedRows.forEach((selectedRow) => {
      const checkFahrzeugExist = (obj) => obj.FZDREFNR === selectedRow.FZDREFNR;

      if (
        !this.fzglist_changeaddress_object.vehicles_array.some(checkFahrzeugExist)
      ) {

        if (this.fzglist_changeaddress_object.vehicles_array.length > 0 && this.fzglist_changeaddress_object.vehicles_array.filter((x) => !x.FZDHERST.includes(selectedRow.FZDHERST)).length > 0) {

          this.alertService.addToast_Warning(
            "Fehler",
            "Fahrzeuge müssen den gleichen Hersteller haben!"
          );
          return;
        }

        this.fzglist_changeaddress_object.vehicles_array.push({
          FZDMANDA: selectedRow.FZDMANDA,
          FZDFIRMA: selectedRow.FZDFIRMA,
          FZDREFNR: selectedRow.FZDREFNR,
          FZDHERST: selectedRow.FZDHERST,
        });
      }

      if (this.fzglist_changeaddress_object.FZDMANDA == "") {
        this.fzglist_changeaddress_object.FZDMANDA = selectedRow.FZDMANDA;
        this.fzglist_changeaddress_object.FZDFIRMA = selectedRow.FZDFIRMA;
        this.fzglist_changeaddress_object.adressdaten.FZDHERST = selectedRow.FZDHERST;
      }
    });

    this.fzglist_changeaddress_object.vehicles_string = "";

    for (let fzg_object of this.fzglist_changeaddress_object.vehicles_array) {

      this.fzglist_changeaddress_object.vehicles_string +=
        fzg_object.FZDMANDA +
        fzg_object.FZDFIRMA +
        fzg_object.FZDREFNR.toString().padStart(10, "0");
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.fzglist_changeaddress_object.FZDMANDA);
    params = params.append("FZDFIRMA", this.fzglist_changeaddress_object.FZDFIRMA);
    params = params.append("modus", this.fzglist_changeaddress_object.modus);
    params = params.append("adresse_json", JSON.stringify(this.fzglist_changeaddress_object.adressdaten));

    params = params.append(
      "selected_vehicles_string",
      this.fzglist_changeaddress_object.vehicles_string
    );

    params = params.append(
      "firstRequest",
      this.fzglist_changeaddress_object.firstRequest == true ? "1" : "0"
    );

    this.dataService
      .call("PlatztoolView", "getAddressFzgListPopUp", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          for (let columndef of data.fzg_table.columndef) {
            if (columndef.type == "euDateColumn") {
              columndef.valueFormatter = euCellRenderer;
            }

            if (columndef.field.includes("HERST")) {
              columndef.maxWidth = 90;
            }

            if (
              columndef.field == "STATTX" &&
              this.fzglist_changeaddress_object.modus == "0"
            ) {
              columndef.hide = true;
            } else {
              columndef.hide = false;
            }
          }

          this.changeAddressFzgListGrid_columnDefs = data.fzg_table.columndef;
          this.changeAddressFzgListGrid.api.setRowData(data.fzg_table.rowdata);
          this.changeAddressFzgListGrid.api.setHeaderHeight(23);

          if (this.fzglist_changeaddress_object.firstRequest) {
            this.fzglist_changeaddress_object.firstRequest = false;
          }

          setTimeout(() => {
            this.changeAddressFzgListGrid.api.sizeColumnsToFit();
          }, 200);

          if (this.fzglist_changeaddress_object.winbox == null) {
            this.fzglist_changeaddress_object.winbox = new WinBox("XXX", {
              x: "center",
              fullscreen: false,
              y: "center",
              width: "70%",
              height: "100%",
              class: "winbox-primary no-full",
              mount: document.getElementById("fzglist-changeaddress-winbox"), // .cloneNode(true)
              onclose: () => {
                if (this.fzglist_changeaddress_object.modus == "1") {
                  /*   this.fzglist_changeaddress_object.sperre =
                       this.getNewSperreObject();
                    */
                  this.fzglist_changeaddress_object.modus = "0";

                  this.set_HauptTabelle();
                  //  this.get_Pakete();
                  this.get_Dienstleistungen();
                  this.get_Lager_Dienstleistungen();

                  this.fzglist_changeaddress_object.active = false;
                  this.fzglist_changeaddress_object.firstRequest = true;
                }

                this.fzglist_changeaddress_object.winbox = null;
                this.fzglist_changeaddress_object.vehicles_array = [];

                this.fzglist_changeaddress_object.adressdaten = this.getEmptyAdressdaten();
              },
            });
          }

          this.setWinboxTitleFzgList(
            this.fzglist_changeaddress_object,
            this.changeAddressFzgListGrid,
            "Fahrzeuge - Adresse"
          );
          this.haupttabelleGrid.api.deselectAll();
        }
      });
  }

  getDownloadSchadensreport() {
    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length > 500) {
        this.alertService.addToast_Error("Fehler", "Maximal 500 Fahrzeuge auswählen");
        return;
    }

    this.spinnerService.show();
    let hasError = false;

    // Flags für Hersteller setzen
    let containsTesla = false;
    let containsDB = false;
    let containsKE = false;
    let containsVW = false;
    let containsAU = false;
    let containsSE = false;
    let containsSK = false;
    let containsMA = false;
    let containsVN = false;

    this.fzglist_downloadSchadensreport_object.vehicles_array = []; // Liste zurücksetzen

    selectedRows.forEach((selectedRow) => {
        if (hasError) return; // Abbruch bei Fehler

        const checkFahrzeugExist = (obj) => obj.FZDREFNR === selectedRow.FZDREFNR;

        if (!this.fzglist_downloadSchadensreport_object.vehicles_array.some(checkFahrzeugExist)) {
            const newObj = {
                FZDREFNR: selectedRow.FZDREFNR,
                SCHADEN: selectedRow.SCHADEN,
                FZDHERST: selectedRow.FZDHERST.toLowerCase(),
            };

            // ❌ Prüfen, ob das Fahrzeug Schäden hat
            if (newObj.SCHADEN === 0 || newObj.SCHADEN === "0") {
                this.alertService.addToast_Warning("Warnung", "Fahrzeug ohne Schäden ausgewählt!");
                hasError = true;
                return;
            }

            // ❌ BMW & Porsche werden ausgeschlossen
            if (newObj.FZDHERST === "bm" || newObj.FZDHERST === "po") {
                this.alertService.addToast_Warning("Warnung", "BMW und Porsche werden über Webanwendung gemeldet!");
                hasError = true;
                return;
            }

            // 🔹 Hersteller prüfen und setzen

            //alert(newObj.FZDHERST)
            switch (newObj.FZDHERST) {
                case "te":
                    containsTesla = true;
                    break;
                case "db":
                    containsDB = true;
                    break;
                case "ke":
                    containsKE = true;
                    break;
                case "vw":
                    containsVN = true;
                    break;
               case "vn":
                    containsVW = true;
                    break;
                case "au":
                    containsAU = true;
                    break;
                case "se":
                    containsSE = true;
                    break;
                case "sk":
                    containsSK = true;
                    break;
                case "ma":
                    containsMA = true;
                    break;
                default:
                    this.alertService.addToast_Error("Fehler", "Unbekannter Hersteller ausgewählt!");
                    hasError = true;
                    return;
            }

            // 🔹 Logik für erlaubte Kombinationen
            const selectedVWGroup = containsVW || containsAU || containsSE || containsSK || containsMA || containsVN;
            const isVWGroupValid = selectedVWGroup; // VW-Gruppe ist erlaubt
            const isOnlyOneSelected = [
              containsDB, containsKE, containsVW, containsAU, containsSE, containsSK, containsMA, containsTesla, containsVN
          ].filter(Boolean).length === 1;
          
          const hasExcluded = containsTesla && !isOnlyOneSelected;
            
            // ❌ Ungültige Kombination verhindern
            if (!(isOnlyOneSelected || isVWGroupValid) || hasExcluded) {
                this.alertService.addToast_Error(
                    "Fehler",
                    "Nur Fahrzeuge vom selben Hersteller oder die Kombination VW + AU + SE + SK + MA sind erlaubt!"
                );
                hasError = true;
                return;
            }

            // ✅ Falls alle Prüfungen bestanden sind, Fahrzeug zur Liste hinzufügen
            this.fzglist_downloadSchadensreport_object.vehicles_array.push(newObj);
        }
    });

    // Falls Fehler → Abbruch
    if (hasError) {
        this.spinnerService.hide();
        return;
    }

    // 🔹 Fahrzeug-IDs in den Request packen
    let params = new HttpParams();
    const fzdRefNrArray = this.fzglist_downloadSchadensreport_object.vehicles_array
        .map(vehicle => vehicle.FZDREFNR)
        .join(',');
    params = params.append("FZDREFNRArray", fzdRefNrArray);

    // 🔹 API-Call zur PDF-Generierung
    this.dataService.call("PlatztoolView", "getPdfReport", params)
        .subscribe((data) => {
            this.spinnerService.hide();

            if (data != null) {
                if (data.error === '') {
                    const downloadUrl = this.globalService.schadensreportpath + data.pathzip;
                    const link = document.createElement('a');
                    link.href = downloadUrl;
                    link.click();

                    this.alertService.addToast_Success("Erfolgreich", "Der Download wurde gestartet!");
                } else {
                    this.alertService.addToast_Error("Fehler", "Der Download wurde nicht gestartet!");
                }
            }
        });
}


  setWinboxTitleFzgList(object, grid, text) {
    object.anzahl_fahrzeuge = grid.api.getDisplayedRowCount();

    setTimeout(() => {
      object.winbox.setTitle(grid.api.getDisplayedRowCount() + " " + text);
    }, 50);
  }

  getInputFilterService(ev) {
    let params = new HttpParams();
    params = params.append("filter_text", ev.filterText);
    params = params.append("FZDMANDA", this.fzglist_addservice_object.FZDMANDA);
    params = params.append("FZDFIRMA", this.fzglist_addservice_object.FZDFIRMA);

    this.dataService
      .call("PlatztoolView", "filterDienstleistungen", params)
      .subscribe((data) => {
        if (data != null) {
          this.fzglist_addservice_object.list_dienstleistungen =
            data.list_dienstleistungen;
        }
      });
  }

  getInputFilterKundeService(addservice, ev) {
    let params = new HttpParams();
    params = params.append(
      "selected_rekdn",
      addservice.dienstleistung.DLFREKDN
    );
    params = params.append(
      "selected_aukdn",
      addservice.dienstleistung.DLFAUKDN
    );
    params = params.append("filter_text", ev.filterText);

    this.dataService
      .call("PlatztoolView", "filterKunde", params)
      .subscribe((data) => {
        if (data != null) {
          addservice.services_kunden = [...data.kunden];
        }
      });
  }

  getInputFilterKundePaket(addpaket, ev) {
    let params = new HttpParams();
    params = params.append("selected_rekdn", addpaket.paket.ASKKNDNR);
    params = params.append("selected_rekdn", addpaket.paket.DLFREKDN);
    params = params.append("filter_text", ev.filterText);

    this.dataService
      .call("PlatztoolView", "filterKunde", params)
      .subscribe((data) => {
        if (data != null) {
          addpaket.pakete_kunden = [...data.kunden];
        }
      });
  }

  getInputFilterLagerdienstleistungen(addlager, ev) {
    let params = new HttpParams();
    params = params.append("FZDMANDA", addlager.FZDMANDA);
    params = params.append("FZDFIRMA", addlager.FZDFIRMA);
    params = params.append(
      "selected_lagerbetriebspunkt",
      addlager.lager.LADBEPKT
    );
    params = params.append(
      "selected_lagerdienstleistung",
      addlager.lager.LADOPTIO
    );

    if (ev != null) {
      params = params.append("filter_text", ev.filterText);
    }

    this.dataService
      .call("PlatztoolView", "filterLagerdienstleistungen", params)
      .subscribe((data) => {
        if (data != null) {
          addlager.list_lagerdienstleistungen = data.lager_dienstleistungen
        }
      });
  }

  getInputFilterKundeLager(addlager, ev, field) {
    let params = new HttpParams();
    params = params.append("selected_rekdn", addlager.lager.LADREKDN);
    params = params.append("selected_aukdn", addlager.lager.LADKNDNR);

    if (ev != null) {
      params = params.append("filter_text", ev.filterText);
    }

    this.dataService
      .call("PlatztoolView", "filterKunde", params)
      .subscribe((data) => {
        if (data != null) {

          addlager.lager_kunden = data.kunden;

          if (field == "LADKNDNR") {
            for (let kunde of addlager.lager_kunden) {
              if (
                addlager.aktive_lagerkunden.find(
                  (lager) => lager.LADKNDNR === kunde.value
                )
              ) {
                kunde.disabled = true;
              }
            }
          } else if (field == "LADREKDN") {
            addlager.lager_rechnungskunden = data.kunden;
            addlager.lager.LADREKDN = addlager.lager.LADKNDNR;
          }
        }
      });
  }

  getInputFilterKunde(addlager, ev, field) {
    let params = new HttpParams();
    params = params.append("selected_rekdn", addlager.lager.LADREKDN);
    params = params.append("selected_aukdn", addlager.lager.LADKNDNR);

    if (ev != null) {
      params = params.append("filter_text", ev.filterText);
    }
    this.dataService
      .call("PlatztoolView", "filterKunde", params)
      .subscribe((data) => {
        if (data != null) {
          if (field == "LADKNDNR") {
            for (let kunde of data.kunden) {
              if (
                addlager.aktive_lagerkunden.find(
                  (lager) => lager.LADKNDNR === kunde.value
                )
              ) {
                kunde.disabled = true;
              }
            }
            addlager.lager_kunden = [...data.kunden];
          } else if (field == "LADREKDN") {
            addlager.lager_rechnungskunden = [...data.kunden];
          }
        }
      });
  }

  get_Schaeden() {  
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDFGNR", this.currentFahrzeug.FZDFGNR);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    this.dataService
      .call("PlatztoolView", "getTabSchaeden", params)
      .subscribe((data) => {

        if (data != null) {
          this.schaeden_schadensarten_bez_object =
            data.schadensarten_bezeichnung;

          console.log(data.schadensarten_bezeichnung);
          console.log(data.schaeden_list);

    
          if (this.damages_columnDefs == null) {


             //   alert(JSON.stringify(data.schaeden_list.rowdata))
            data.schaeden_list.columndef.push({
              maxWidth: 75,
              field: "SCHADENSFOTOS",
              headerName: "",
              cellRenderer: DownloadPictureButtonRendererComponent,
               cellRendererParams: {
                onClick: this.onDamagePictureButtonClick.bind(this),
                label: "Click 1",
                foto_arrays: data.schaeden_list.rowdata,
              }, 

            });

            for (let columndef of data.schaeden_list.columndef) {
               if (columndef.field == "FSZKATEG") {
                columndef.rowGroup = false;
                columndef.hide = true;
                columndef.valueFormatter =
                  this.gridSchadenskategorieFormatter.bind(this);
              } 

               if (columndef.field == "FSZBEREI") {
                columndef.headerName = "";
                columndef.minWidth = 60;
                columndef.maxWidth = 60;
                columndef.hide = true;
                columndef.valueFormatter = (params) => {
                  return params.data == null ? "" : params.data.FSZBEREI + " " + params.data.FSZPOS;
                };
              } 

              if (columndef.field == "FSZBEREI_WERT") {
                columndef.headerName =     this.translate.instant("SCHADENSGRÖSSE") ;       
             //   alert(JSON.stringify(columndef))
                columndef.minWidth = 135;
              }

              if (columndef.field == "FSZART") {
                columndef.minWidth = 125;
              }

              if (columndef.field == "FSZAENDA") {
                columndef.minWidth = 115;
                columndef.maxWidth = 115;
              }

              if (columndef.field == "FSZART") {
                columndef.valueFormatter = (params) => {
                  return this.schaeden_schadensarten_bez_object[
                    params?.data?.FSZART.trim()
                  ];
                };
              }

              if (columndef.field == "SCHBEZEI") {
                columndef.minWidth = 240;
                columndef.tooltip = (params) => params.value;
                columndef.cellClass = "cis-primary-color";
              }

              if (columndef.field == "FSZPOS") {
                columndef.hide = true;
                columndef.maxWidth = 75;
              }

              if (columndef.field == "FSZBEM") {
                columndef.minWidth = 130;
                columndef.tooltip = (params) =>
                  this.translate.instant("SCHADEN_BEMERKUNG") +
                  ": " +
                  params.value;
              }

              if (columndef.field == "FSZVERUR_WERT") {
                columndef.headerName =     this.translate.instant("SCHADENSVERURSACHER") ;       
             //   alert(JSON.stringify(columndef))
                columndef.minWidth = 135;
              }

              if (columndef.field == "FSZUSER") {
                columndef.headerName =     this.translate.instant("SCHADEN_USER") ;       
             //   alert(JSON.stringify(columndef))
                columndef.minWidth = 135;
              }


              if (columndef.type == "euDateColumn") {
                columndef.valueFormatter = euCellRenderer;
              }


              this.damages_columnDefs = data.schaeden_list.columndef;
            }
          }

          this.damagesGrid.api.setRowData(data.schaeden_list.rowdata);
          this.damagesGrid.api.setHeaderHeight(23);

         // alert(this.damagesGrid.api)
          setTimeout(() => {
try {
     this.damagesGrid.api.sizeColumnsToFit();
} catch (error) {
  
}
          }, 200);

          /*
          this.countDamagePics = 0;

          for (let foto of data.foto_url) {
            if (foto.foto_url != null) {
              this.countDamagePics++;
            }
          }
          */
        }
      });
  }

  get_Dienstleistungen() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("service_tabelle_aktion", this.service_tabelle_aktion);

    this.dataService
      .call("PlatztoolView", "getTabDienstleistungen", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.services_columnDefs == null) {
            data.columndef.push({
              field: "DL_STATUS",
              filter: "agTextColumnFilter",
              headerName: this.translate.instant("SERVICE_STATUS"),
              cellClass: (params) => {
                if (params.value == "0001-01-01") {
                  return "cis-primary-color";
                } else {
                  return "cis_status_erledigt";
                }
              },
              valueFormatter: (params) => {
                if (params.value == "0001-01-01") {
                  return this.translate.instant("OFFEN");
                } else if (params.value !== undefined) {
                  return this.translate.instant("ERLEDIGT");
                }
              },
            });

            for (let columndef of data.columndef) {
              if (columndef.field == "DLFBEPKT") {
                columndef.rowGroup = true;
                columndef.hide = true;
                columndef.valueFormatter = gridBetriebspunktFormatter;
              }

              if (columndef.field == "DLFLITER") {
                columndef.valueFormatter = serviceLiterFormatter;
              }

              if (columndef.field == "DLFOPTIO") {
                columndef.maxWidth = 130;
              }

              if (columndef.field == "DILBEZ25") {
                columndef.minWidth = 250;
                columndef.tooltip = (params) => params.value;
                columndef.cellClass = "cis-primary-color";
              }

              if (columndef.type == "euDateColumn") {
                columndef.valueFormatter = euCellRenderer;
              }
            }

            this.services_columnDefs = data.columndef;
          }

          this.servicesGrid.api.setRowData(data.rowdata);
          this.servicesGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.servicesGrid.api.sizeColumnsToFit();
          }, 200);
        }
      });
  }

  get_Pakete() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZGTYP", this.currentFahrzeug.FZGTYP);
    params = params.append("FZGTYPGR", this.currentFahrzeug.FZGTYPGR);
    params = params.append("FZGTYPKL", this.currentFahrzeug.FZGTYPKL);
    params = params.append("FZGNEUKZ", this.currentFahrzeug.FZGNEUKZ);
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    this.dataService
      .call("PlatztoolView", "getTabPakete", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.servicepakete_columnDefs == null) {
            this.servicepakete_columnDefs = data.columndef;
          }

          this.servicepaketeGrid.api.setRowData(data.rowdata);
          this.servicepaketeGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.servicepaketeGrid.api.sizeColumnsToFit();
          }, 100);
        }
      });
  }

  get_Sperren() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    this.dataService
      .call("PlatztoolView", "getTabSperren", params)
      .subscribe((data) => {
        if (data != null) {
          for (let columndef of data.columndef) {
            if (columndef.type == "euDateColumn") {
              columndef.valueFormatter = euCellRenderer;
            }
          }
          this.sperren_columnDefs = data.columndef;

          this.sperrenGrid.api.setRowData(data.rowdata);
          this.sperrenGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.sperrenGrid.api.sizeColumnsToFit();
          }, 200);
        }
      });
  }

  getInputFilterOrte(feld, obj, selected_ort, event) {
    let params = new HttpParams();
    params = params.append("filter_text", event.filterText);
    params = params.append("selected_ort", selected_ort);

    this.dataService
      .call("PlatztoolView", "filterOrte", params)
      .subscribe((data) => {
        if (data != null) {
          obj[feld] = data.orte_list;
        }
      });
  }

  init_popup_adressaenderung(adresse, event) {
    adresse.popup_instance = event.inst;
  }

  set_popup_adressaenderung(adresse) {
    let selected_dienstleistung_obj = [];

    for (let dienstleistungen_obj of adresse.popup_dienstleistungen) {
      for (let selected_dienstleistung of adresse.popup_dienstleistungen_selected) {
        if (selected_dienstleistung == dienstleistungen_obj.value) {
          selected_dienstleistung_obj.push(dienstleistungen_obj);
        }
      }
    }

    let selected_dienstleistung_string = JSON.stringify(
      selected_dienstleistung_obj
    ).replace(/"([^"]+)":/g, function ($0, $1) {
      return '"' + $1.toUpperCase() + '":';
    });

    let params = new HttpParams();
    params = params.append(
      "selected_dienstleistung_json",
      selected_dienstleistung_string
    );

    this.dataService
      .call("PlatztoolView", "loeschen_selected_dienstleistungen", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (adresse.winbox != null) {
          adresse.winbox.close();
        }

        this.adressen_array = this.adressen_array.filter(function (obj) {
          return obj.winbox_id !== adresse.winbox_id;
        });

        this.set_HauptTabelle();
        this.get_Dienstleistungen();
        this.get_Lager_Dienstleistungen();
        // this.get_Pakete();
      });
  }



  saveNewFahrzeug(fzgadd) {

    this.spinnerService.show();

    let fahrzeug = {
      "FZDFIRMA": fzgadd.object.FZDFIRMA.value,
      "FZDFGNR": fzgadd.object.FZDFGNR.value,
      "FZDHERST": fzgadd.object.FZDHERST.value,
      "FZGTYPBE": fzgadd.object.FZGTYPBE.value,
      "FZRREKDN": fzgadd.object.FZRREKDN.value,
      "FZRRECKZ": fzgadd.object.FZRRECKZ.value,
      "FZDRELAT": fzgadd.object.FZDRELAT.value,
      "FZDGEBIE": fzgadd.object.FZDGEBIE.value
    }

    let params = new HttpParams();
let obj =fzgadd.adressdaten;

/* alert(JSON.stringify(fzgadd.adressdaten.FZDEMPN1))
alert(JSON.stringify(fzgadd.adressdaten.FZDEMPN2))
alert(JSON.stringify(fzgadd.adressdaten.FZDEMPN3))
alert(JSON.stringify(fzgadd.adressdaten.FZDEMPST))
alert(JSON.stringify(fzgadd.adressdaten.FZDEMPOR)) */
    if (obj["FZDLIEN1"] == "" || obj["FZDLIEST"] == "" || obj["FZDLIEOR"] == "") {
      obj["FZDLIEN1"] = obj["FZDEMPN1"];
      obj["FZDLIEN2"] = obj["FZDEMPN2"];
      obj["FZDLIEN3"] = obj["FZDEMPN3"];
      obj["FZDLIEST"] = obj["FZDEMPST"];
      obj["FZDLIEOR"] = obj["FZDEMPOR"];
      obj["FZDLIEKD"] = obj["FZDEMPKD"];
      obj["FZDLIEPL"] = obj["FZDEMPPL"];


    }


    params = params.append("fahrzeug_json", JSON.stringify(fahrzeug));
    params = params.append("adresse_json", JSON.stringify(fzgadd.adressdaten));

    this.dataService
      .call("PlatztoolView", "saveNewFahrzeug", params)
      .subscribe((data) => {
        this.spinnerService.hide();


        this.fzgadd_array = this.fzgadd_array.filter(function (obj) {
          return obj.winbox_id !== fzgadd.winbox_id;
        });


        if (data != null) {

          if (data.success) {
            this.alertService.addToast_Success("Erfolgreich", "Fahrzeug erfolgreich im System angelegt");

            if (fzgadd.winbox != null) {
              fzgadd.winbox.close();
            }
          }

      this.haupt_tabelle_aktion = 'standard'
          this.changeView();
       //   this.set_HauptTabelle();
          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          //this.get_Pakete();
        }
      });


  }
   toUpperCase(obj) {
    obj.value = obj.value.toUpperCase();
 // this. fzgadd.object.FZDFGNR.value = this.fzgadd.object.FZDFGNR.value.toUpperCase();
  }
  saveAdresse(adresse) {
    this.spinnerService.show();

    let params = new HttpParams();
    adresse.adressdaten["FZDMANDA"] = adresse.FZDMANDA;
    adresse.adressdaten["FZDFIRMA"] = adresse.FZDFIRMA;
    adresse.adressdaten["FZDREFNR"] = adresse.FZDREFNR;

    params = params.append("adresse_json", JSON.stringify(adresse.adressdaten));

    this.dataService
      .call("PlatztoolView", "saveAdresse", params)
      .subscribe((data) => {
        this.spinnerService.hide();

        if (data != null) {
          if (data.hasOwnProperty("offene_dienstleistungen"))
            if (data.offene_dienstleistungen.length > 0) {
              adresse.popup_dienstleistungen = data.offene_dienstleistungen;
              adresse.popup_instance.show();
              return;
            }

          if (adresse.winbox != null) {
            adresse.winbox.close();
          }

          this.adressen_array = this.adressen_array.filter(function (obj) {
            return obj.winbox_id !== adresse.winbox_id;
          });

          this.get_Dienstleistungen();
          this.get_Lager_Dienstleistungen();
          // this.get_Pakete();

          this.set_HauptTabelle();
        }
      });
  }



  set_miguel(feld: any) {
  }


  set_adresse(feld, obj) {
    var selected_adresse = Object.assign(
      {},
      obj[feld + "_NUMMER_LIST"].filter(
        (element) => element.value == obj[feld + "_NUMMER"]
      )[0]
    );
    let ids = ["KD", "AD", "HA"];
    let feld_id = feld.slice(0, 3);

    for (let id of ids) {
      if (obj[feld].includes(id)) {
        obj["FZD" + feld_id + id] = obj[feld + "_NUMMER"];
      } else {
        obj["FZD" + feld_id + id] = id == "AD" ? "0" : "";
      }
    }

    obj["FZD" + feld_id + "N1"] = selected_adresse.adrname1;
    obj["FZD" + feld_id + "N2"] = selected_adresse.adrname2;
    obj["FZD" + feld_id + "N3"] = selected_adresse.adrname3;
    obj["FZD" + feld_id + "ST"] = selected_adresse.adrstras;
    obj["FZD" + feld_id + "LA"] = selected_adresse.adrland;
    obj["FZD" + feld_id + "PL"] = selected_adresse.adrplz;
    obj["FZD" + feld_id + "OR"] = selected_adresse.adrort;
    obj["FZD" + feld_id + "BK"] = "";
    obj["FZD" + feld_id + "BO"] = "";
    obj[feld + "_ORT"] = selected_adresse.concat_ort;
    obj[feld + "_ORT_LIST"] = [];

    let ort_list_element = {
      value: selected_adresse.concat_ort,
      text:
        obj["FZD" + feld_id + "LA"] +
        "-" +
        obj["FZD" + feld_id + "PL"] +
        " " +
        obj["FZD" + feld_id + "OR"],
    };

    obj[feld + "_ORT_LIST"].push(ort_list_element);

    if (selected_adresse.adrname1.length > 15) {
      obj["FZD" + feld_id + "BK"] = selected_adresse.adrname1.slice(0, 15);
    } else {
      obj["FZD" + feld_id + "BK"] = selected_adresse.adrname1;
    }

    if (selected_adresse.adrort.length > 20) {
      obj["FZD" + feld_id + "BO"] = selected_adresse.adrort.splice(0, 20);
    } else {
      obj["FZD" + feld_id + "BO"] = selected_adresse.adrort;
    }

    if (feld == "EMPFAENGER") {
      if (
        obj["FZDLIEKD"] == "" &&
        obj["FZDLIEHA"] == "" &&
        obj["FZDLIEAD"] == "0" &&
        obj["FZDLIEN1"] == "" &&
        obj["FZDLIEN2"] == "" &&
        obj["FZDLIEN3"] == ""
      ) {
        let lieferung_feld = obj[feld].replace("EMP", "LIE");
        let lieferung_nummer = obj[feld + "_NUMMER"];

        feld_id = "LIE";
        feld = "LIEFERUNG";

        obj[feld] = lieferung_feld;
        obj[feld + "_NUMMER"] = lieferung_nummer;

        obj["FZD" + feld_id + "N1"] = selected_adresse.adrname1;
        obj["FZD" + feld_id + "N2"] = selected_adresse.adrname2;
        obj["FZD" + feld_id + "N3"] = selected_adresse.adrname3;
        obj["FZD" + feld_id + "ST"] = selected_adresse.adrstras;
        obj["FZD" + feld_id + "LA"] = selected_adresse.adrland;
        obj["FZD" + feld_id + "PL"] = selected_adresse.adrplz;
        obj["FZD" + feld_id + "OR"] = selected_adresse.adrort;
        obj["FZD" + feld_id + "BK"] = "";
        obj["FZD" + feld_id + "BO"] = "";
        obj[feld + "_ORT"] = selected_adresse.concat_ort;
        obj[feld + "_NUMMER_LIST"] = obj["EMPFAENGER_NUMMER_LIST"];
        obj[feld + "_ORT_LIST"] = [];

        let ort_list_element = {
          value: selected_adresse.concat_ort,
          text:
            obj["FZD" + feld_id + "LA"] +
            "-" +
            obj["FZD" + feld_id + "PL"] +
            " " +
            obj["FZD" + feld_id + "OR"],
        };

        obj[feld + "_ORT_LIST"].push(ort_list_element);
      }
    }
  }

  onAdressartChange(feld, obj, event) {
    obj[feld + "_NUMMER"] = null;
    obj[feld + "_ORT"] = "";
    obj[feld + "_NUMMER_LIST"] = [];
    obj[feld + "_ORT_LIST"] = [];

    let feld_id = feld.slice(0, 3);
    obj["FZD" + feld_id + "N1"] = "";
    obj["FZD" + feld_id + "N2"] = "";
    obj["FZD" + feld_id + "N3"] = "";
    obj["FZD" + feld_id + "ST"] = "";
    obj["FZD" + feld_id + "LA"] = "";
    obj["FZD" + feld_id + "PL"] = "";
    obj["FZD" + feld_id + "OR"] = "";
    obj["FZD" + feld_id + "BK"] = "";
    obj["FZD" + feld_id + "BO"] = "";

    obj["FZD" + feld_id + "AD"] = "0";
    obj["FZD" + feld_id + "HA"] = "";
    obj["FZD" + feld_id + "KD"] = "";
  }

  checkAdresseUnvollstaendig(obj) {
    // alert(obj["FZDTOUNR"] )
    if (obj.hasOwnProperty("FZDTOUNR") && obj["FZDTOUNR"] != 0) {
      // Hier kann man keine Meldung, das kommt sehr oft ????
      //  this.alertService.addToast_Info("Tournummer", "Fzg mit Tournummer: "+obj["FZDTOUNR"]);

      return true;
    }

    if (this.globalService.REF01.KUNDE == 'BTR_LOGISTIK') {
      if (
        obj["FZDABSN1"] == "" ||
        obj["FZDABSN3"] == "" ||
        obj["FZDEMPN1"] == "" ||
        obj["FZDEMPN3"] == "" ||
        obj["FZDLIEN1"] == "" ||
        obj["FZDLIEN3"] == "" ||
        obj["FZDABSOR"] == "" ||
        obj["FZDEMPOR"] == "" ||
        obj["FZDLIEOR"] == ""
      ) {
        return true;
      }
    } else {



      console.log("log200 " + obj["FZDLIEOR"]);

      if (
        obj["FZDABSN1"] == "" ||
        obj["FZDEMPN1"] == "" ||
   /*      obj["FZDLIEN1"] == "" || */
        obj["FZDABSST"] == "" ||
        obj["FZDEMPST"] == "" ||
/*         obj["FZDLIEST"] == "" || */
        obj["FZDABSOR"] == "" || 
        obj["FZDEMPOR"] == ""  
/*         obj["FZDLIEOR"] == "" */
      ) {





        return true;
      }
    }

    return false;
  }



  getInputFilterNummer(feld, obj, event) {
  

    let params = new HttpParams();
    params = params.append("filter_text", event.filterText);

    if (obj["FZDHERST"].hasOwnProperty("value")) {
    //  alert(obj["FZDHERST"].value);
    }

    params = params.append("hersteller", obj["FZDHERST"]);
    params = params.append("adressart", obj[feld]);

    this.dataService
      .call("PlatztoolView", "filterNummerAdresse", params)
      .subscribe((data) => {
        if (data != null) {
          obj[feld + "_NUMMER_LIST"] = data.nummer_list;
        }
      });
  }

  getHeaderText(object) {

    if (object == null || object == undefined) {
      return "";
    }

    if (object.includes("KD")) {
      return "Kunde";
    }

    if (object.includes("HA")) {
      return "Händler";
    }

    if (object.includes("AD")) {
      return "Adresse";
    }
  }

  getAllgemeinInfo() {
    this.spinnerService.show();

    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZDFGNR", this.currentFahrzeug.FZDFGNR);
    params = params.append("FZDLOEKZ", this.currentFahrzeug.FZDLOEKZ);

    this.dataService
      .call("PlatztoolView", "getAllgemeinInfo", params)
      .subscribe((data) => {
        if (data != null) {
          this.general_fahrzeug_info = data;
        }

        this.spinnerService.hide();
      });
  }

  getTabZusatzbilder() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZDFGNR", this.currentFahrzeug.FZDFGNR);

    this.dataService
      .call("PlatztoolView", "getTabZusatzbilder", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.pictures_columnDefs == null) {
            data.pictures_list.columndef.push({
              maxWidth: 75,
              field: "FOTO",
              headerName: "",
              cellRenderer: "downloadPictureButtonRenderer",
              cellRendererParams: {
                onClick: this.onAdditonalPictureButtonClick.bind(this),
                label: "Click 1",
              },
            });

            for (let columndef of data.pictures_list.columndef) {
              if (columndef.field == "HAPSAART") {
                columndef.cellClass = "cis-primary-color";
              }

              if (columndef.field == "PARTEXT") {
                columndef.minWidth = 200;
                columndef.cellClass = "cis-primary-color";
              }
            }

            this.pictures_columnDefs = data.pictures_list.columndef;
          }

          this.picturesGrid.api.setRowData(data.pictures_list.rowdata);
          this.picturesGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.picturesGrid.api.sizeColumnsToFit();
          }, 200);
        }
      });
  }

  get_Document_base64String(fahrgestellnummer, fileName) {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("fahrgestellnummer", fahrgestellnummer);
    params = params.append("filename", fileName);

    this.dataService
      .call("PlatztoolView", "getDocument_base64String", params)
      .subscribe((data) => {
        if (data != null) {
          this.downloadDocument(data.document_base64, data.filename.trim());
        }
      });
  }

  gridDocumentNameFormatter(params) {
    return this.translate.instant("SCHADENSPROTOKOLL");
  }

  onDamagePictureButtonClick(e) {

    console.log(e.rowData);

    // Hier wird das pictureUrl-Objekt umgewandelt, falls es ein Objekt ist
    if (e.rowData.FOTO_URL && typeof e.rowData.FOTO_URL === 'object') {
      // Verwende reduce, um alle Arrays innerhalb von FOTO_URL zu einem einzigen Array zu kombinieren
      const pictureUrlArray = Object.values(e.rowData.FOTO_URL).reduce<string[]>((acc, curr) => {
        // Stelle sicher, dass curr ein Array von Strings ist
        if (Array.isArray(curr)) {
          return acc.concat(curr as string[]); // cast curr als string[]
        }
        return acc; // Falls curr kein Array ist, einfach den Akkumulator zurückgeben
      }, []);
      this.schadenfoto_modal.pictureUrl = pictureUrlArray;
    } else {
      // Falls es bereits ein Array ist, kannst du es direkt zuweisen
      this.schadenfoto_modal.pictureUrl = e.rowData.FOTO_URL || [];
    }

    this.schadenfoto_modal.fileName = e.rowData.FOTO_fileName;
    this.schadenfoto_modal.FSZBEREI = e.rowData.FSZBEREI;
    this.schadenfoto_modal.FSZPOS = e.rowData.FSZPOS;
    this.schadenfoto_modal.SCHBEZEI = e.rowData.SCHBEZEI;
    this.schadenfoto_modal.init = true;
    this.schadenfoto_modal.images = e.images;
    this.schadenfoto_modal.ueberSchriftArray = [
      'Foto Fahrzeug',
      'Foto Teil',
      'Foto Schaden',
    ];
    this.schadenfoto_modal.heading = e.rowData.SCHBEZEI;

    this.zusatzbild_modal = {
      pictureUrl: null,
      fileName: "",
      HAPHAENR: null,
      HAPSAART: "",
      PARTEXT: "",
      init: null,
    };
  }

  onAdditonalPictureButtonClick(e) {
    this.zusatzbild_modal.pictureUrl = e.rowData.FOTO_URL;
    this.zusatzbild_modal.fileName = e.rowData.FOTO_fileName;
    this.zusatzbild_modal.HAPHAENR = e.rowData.HAPHAENR;
    this.zusatzbild_modal.HAPSAART = e.rowData.HAPSAART;
    this.zusatzbild_modal.PARTEXT = e.rowData.PARTEXT;
    this.zusatzbild_modal.init = true;

    this.schadenfoto_modal = {
      pictureUrl: [],
      fileName: "",
      FSZBEREI: "",
      FSZPOS: "",
      SCHBEZEI: "",
      init: null,
      images: null,
      ueberSchriftArray: [],
      heading: "",
    };
  }

  onDocumentDownloadButtonClick(e) {
    this.get_Document_base64String(
      this.currentFahrzeug.FZDFGNR,
      e.rowData.FSPPROT
    );
  }

  downloadSchadensfoto(schadenfoto_modal) {

    const blobData = this.convertBase64ToBlobData(schadenfoto_modal.pictureUrl, 'image/jpeg');


    if (window.navigator && (window.navigator as any).msSaveOrOpenBlob) { //IE
      window.navigator.msSaveOrOpenBlob(blobData, schadenfoto_modal.fileName);
    } else { // chrome
      const blob = new Blob([blobData], { type: "image/jpeg" });
      const url = window.URL.createObjectURL(blob);
      // window.open(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = schadenfoto_modal.fileName;
      link.click();
    }
  }
  downloadZipSchadensbilder(base64String) {

    const blobData = this.convertBase64ToBlobData(base64String, 'application.pdf');


    if (window.navigator && (window.navigator as any).msSaveOrOpenBlob) { //IE
      (window.navigator as any).msSaveOrOpenBlob(blobData, this.currentFahrzeug.FZDFGNR.trim() + ".ZIP");
    } else { // chrome
      const blob = new Blob([blobData], { type: "image/jpeg" });
      const url = window.URL.createObjectURL(blob);
      // window.open(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = this.currentFahrzeug.FZDFGNR.trim() + ".ZIP";
      link.click();
    }
  }
  downloadZusatzbild(zusatzbild_modal) {
    const blobData = this.convertBase64ToBlobData(
      zusatzbild_modal.pictureUrl,
      "image/jpeg"
    );

    if (window.navigator && (window.navigator as any).msSaveOrOpenBlob) {
      //IE
      (window.navigator as any).msSaveOrOpenBlob(
        blobData,
        this.currentFahrzeug.FZDFGNR.trim() + "_" + zusatzbild_modal.fileName
      );
    } else {
      //chrome
      const blob = new Blob([blobData], { type: "image/jpeg" });
      const url = window.URL.createObjectURL(blob);
      window.open(url);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        this.currentFahrzeug.FZDFGNR.trim() + "_" + zusatzbild_modal.fileName;
      link.click();
    }
  }

  downloadDocument(dataUrl, fileName) {
    const blobData = this.convertBase64ToBlobData(dataUrl, "application/pdf");

    if (window.navigator && (window.navigator as any).msSaveOrOpenBlob) {
      //IE
      (window.navigator as any).msSaveOrOpenBlob(blobData, fileName);
    } else {
      //chrome
      const blob = new Blob([blobData], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      window.open(url);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
    }
  }

  cellRendererStatus(params) {
    if (params.value === undefined) {
      return params.value;
    }

    var html_content;
    if (params.value == this.translate.instant("GELIEFERT")) {
      html_content =
        '<span class="badge bg-anlieferung badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("GELIEFERT").toUpperCase() +
        "</span> ";
    } else if (params.value === this.translate.instant("TRANSPORT")) {
      html_content =
        '<span class="badge bg-transport badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("TRANSPORT").toUpperCase() +
        "</span> ";
    } else if (params.value === this.translate.instant("IN_TOUR")) {
      html_content =
        '<span class="badge bg-intour badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("IN_TOUR").toUpperCase() +
        "</span> ";
    } else if (params.value === this.translate.instant("DISPOBEREIT")) {
      html_content =
        '<span class="badge bg-dispobereit badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("DISPOBEREIT").toUpperCase() +
        "</span> ";
    } else if (params.value == this.translate.instant("STATUS_LAGERABRUF")) {
      html_content =
        '<span class="badge bg-lagerabruf badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("STATUS_LAGERABRUF").toUpperCase() +
        "</span> ";
    } else if (params.value === this.translate.instant("EINGANG")) {
      html_content =
        '<span class="badge bg-eingang badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("EINGANG").toUpperCase() +
        "</span> ";
    } else if (params.value === this.translate.instant("AVIS")) {
      html_content =
        '<span class="badge bg-avisierung badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("AVIS").toUpperCase() +
        "</span> ";
    } else {
      html_content =
        '<span class="badge bg-keinavis badge-pill" style="margin-right: 5px; line-height: 1 !important">' +
        this.translate.instant("KEIN_AVIS").toUpperCase() +
        "</span> ";
    }
    return html_content;
  }

  cellRendererFahrgestellnummer(params) {
    if (params.data === undefined) {
      return params.value;
    }

    var html_content;
    if (params.data.FZDKADAT != "0001-01-01") {
      html_content =
        '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-style-1">' +
        this.translate.instant("GELIEFERT").toUpperCase() +
        "</span> " +
        "<span style='position: absolute; left: 92px'>" +
        params.value +
        "</span>";
    } else if (params.data.FZDTPDAT != "0001-01-01") {
      html_content =
        '<span class="badge bg-transport badge-pill cis-aggrid-badge-cell-style-1">' +
        this.translate.instant("TRANSPORT").toUpperCase() +
        "</span> " +
        "<span style='position: absolute; left: 92px'>" +
        params.value +
        "</span>";
    } else if (params.data.FZDEIDAT != "0001-01-01") {
      html_content =
        '<span class="badge bg-eingang badge-pill cis-aggrid-badge-cell-style-1">' +
        this.translate.instant("EINGANG").toUpperCase() +
        "</span> " +
        "<span style='position: absolute; left: 92px'>" +
        params.value +
        "</span>";
    } else if (params.data.FZDBEDAT != "0001-01-01") {
      html_content =
        '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-style-1">' +
        this.translate.instant("AVIS").toUpperCase() +
        "</span> " +
        "<span style='position: absolute; left: 92px'>" +
        params.value +
        "</span>";
    } else {
      html_content =
        '<span class="badge bg-keinavis badge-pill cis-aggrid-badge-cell-style-1">' +
        this.translate.instant("KEIN_AVIS").toUpperCase() +
        "</span> " +
        "<span style='position: absolute; left: 92px'>" +
        params.value +
        "</span>";
    }

    return html_content;
  }

  convertBase64ToBlobData(base64Data: string, contentType, sliceSize = 512) {
    var i = base64Data.indexOf(",") + 1;
    var prefix = base64Data.substring(0, i);
    var dataUrl = base64Data.substring(i);

    const byteCharacters = atob(dataUrl);
    const byteArrays: any[] = [];

    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);

      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);

      byteArrays.push(byteArray);
    }

    const blob = new Blob(byteArrays, { type: contentType });
    return blob;
  }

  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length < 13) {
      setTimeout(() => {
        gridApi.sizeColumnsToFit();
      }, 12);
    }
  }

  damages_onGridReady(params) {
    // this.damagesGrid = params.api; // To access the grids API
  }

  gridSchadenskategorieFormatter(params) {
    if (params.value !== undefined) {
      params.value = params.value.trim();
    }

    if (params.value == "1") {
      return this.translate.instant("VORSCHADEN").toUpperCase();
    }

    if (params.value == "2") {
      return this.translate.instant("PLATZ").toUpperCase();
    }

    if (params.value == "3") {
      return this.translate.instant("AUSGANG").toUpperCase();
    }
  }

  get_Platzverlauf() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    this.dataService
      .call("FahrzeugauskunftView", "getPlatzverlauf", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.platzverlauf_columnDefs == null) {
            for (let columndef of data.columndef) {
              if (columndef.field == "PLVGEOPOS") {
                columndef.cellRenderer = "platzverlaufButtonCellRenderer";
                /*  columndef.cellRendererParams = {
              onClick: this.onDocumentDownloadButtonClick.bind(this),
              label: 'Click 1'
            } */
              }

              if (columndef.type == "euDateColumn") {
                columndef.valueFormatter = euCellRenderer;
              }
            }

            this.platzverlauf_columnDefs = data.columndef;
          }

          this.platzverlaufGrid.api.setRowData(data.rowdata);
          this.platzverlaufGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.platzverlaufGrid.api.sizeColumnsToFit();
          }, 180);
        }
      });
  }

  executefahrzeugDrucken(id: any) {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }
    let params = new HttpParams();
    // params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append("id", id);
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);

    this.dataService
      .call("PlatztoolView", "executefahrzeugDrucken", params)
      .subscribe((data) => {
        if (data != null && data != "") {
          this.alertService.addToast_Error("Error", data.error);
        }
      });
  }

  executefahrzeugLöschen() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }
    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    params = params.append("FZDLOEKZ", this.currentFahrzeug.FZDLOEKZ);

    this.dataService
      .call("PlatztoolView", "executefahrzeugLoeschen", params)
      .subscribe((data) => {


        this.refreshHaupttabelle();
      });
  }

  getdruckmenuElemente() {
    let params = new HttpParams();
    // params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    // params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    // params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    // params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    this.dataService
      .call("PlatztoolView", "getdruckmenuElemente", params)
      .subscribe((data) => {
        if (data != null) {
          this.druckmenuElemente = data.PARREKEY_PARDATA_PARTEXT;
        }
      });
  }

  get_Betriebspunkte() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    this.dataService
      .call("PlatztoolView", "getBetriebspunkte", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.betriebspunkte_columnDefs == null) {
            for (let columndef of data.columndef) {
              if (columndef.type == "euDateColumn") {
                columndef.valueFormatter = euCellRenderer;
              }
            }

            this.betriebspunkte_columnDefs = data.columndef;
          }

          this.betriebspunkteGrid.api.setRowData(data.rowdata);
          this.betriebspunkteGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.betriebspunkteGrid.api.sizeColumnsToFit();
          }, 180);
        }
      });
  }

  get_Ausstattung() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);
    params = params.append("FZDHERST", this.currentFahrzeug.FZDHERST);
    this.dataService
      .call("PlatztoolView", "getAusstattung", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.ausstattung_columnDefs == null) {
            for (let columndef of data.columndef) {
              if (columndef.type == "euDateColumn") {
                columndef.valueFormatter = euCellRenderer;
              }

              if (columndef.field == "AUSBEZ35") {
                columndef.minWidth = 300;
              }
            }

            this.ausstattung_columnDefs = data.columndef;
          }

          this.ausstattungGrid.api.setRowData(data.rowdata);
          this.ausstattungGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.ausstattungGrid.api.sizeColumnsToFit();
          }, 180);
        }
      });
  }

  get_Fahrzeugstati() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);

    this.dataService
      .call("PlatztoolView", "get_Fahrzeugstati", params)
      .subscribe((data) => {
        if (data != null) {
          if (this.fahrzeugstati_columndefs == null) {
            for (let columndef of data.columndef) {
              if (columndef.type == "euDateColumn") {
                columndef.valueFormatter = euCellRenderer;
              }

              if (columndef.field == "ausbez35") {
                columndef.minwidth = 300;
              }
            }

            this.fahrzeugstati_columndefs = data.columndef;
          }

          this.fahrzeugstatusGrid.api.setRowData(data.rowdata);
          this.fahrzeugstatusGrid.api.setHeaderHeight(23);

          setTimeout(() => {
            this.fahrzeugstatusGrid.api.sizeColumnsToFit();
          }, 180);
        }
      });
  }

  getSpalte(tab, aktive_spalte) {
    if (tab.content == null) return [];

    return tab.content.filter((obj) => {
      return obj.gruppen_spalte === aktive_spalte;
    });
  }

  addFilterChangeEvent() {
    setTimeout(() => {
      this.haupttabelleGrid.api.eventService.addEventListener(
        "filterChanged",
        (e) => {
          let sql_where_filter = "";
          let filterText = "";

          var filters = this.haupttabelleGrid.api.getFilterModel();
          this.filter_save = this.haupttabelleGrid.api.getFilterModel();

          Object.keys(filters).forEach((key) => {
            key = key.split("_")[0];

            let filter = filters[key];

            filterText = filter["filter"];

            if (filter["filterType"] == "text") {
              filterText = filter["filter"]
                .replace(/'/g, "&quote")
                .replace("DELETE", "")
                .replace("UPDATE", "")
                .replace("INSERT", "")
                .replace("FROM", "")
                .replace("DROP", "")
                .replace("FROM", "")
                .replace("ALTER", "")
                .replace(",", "   ")
                .replace("/", "   ");

              switch (filter["type"]) {
                case "contains": {
                  let fzgfgnr_array;

                  if (key == "FZDFGNR") {
                    filterText = filterText
                      .replace(/\s\s+/g, " ")
                      .replace(/[^a-zA-Z0-9 ;]/g, "")
                      .replace(/ /g, ";");

                    fzgfgnr_array = filterText.split(";");
                    if (fzgfgnr_array.length == 1) {
                      if (filterText.length == 17) {
                        sql_where_filter +=
                          " AND " +
                          "UPPER(" +
                          key +
                          ")" +
                          " = '" +
                          this.globalService.removeCharacters(
                            filterText.toUpperCase(),
                            17
                          ) +
                          "' ";
                      } else {
                        sql_where_filter +=
                          " AND " +
                          "UPPER(" +
                          key +
                          ")" +
                          " LIKE '%" +
                          this.globalService.removeCharacters(
                            filterText.toUpperCase(),
                            17
                          ) +
                          "%' ";
                      }
                    } else {
                      sql_where_filter +=
                        " AND (  UPPER(" +
                        key +
                        ")" +
                        " = '" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "' ";

                      for (var i = 1; i < fzgfgnr_array.length; i++) {
                        sql_where_filter +=
                          " OR UPPER(" +
                          key +
                          ")" +
                          " = '" +
                          this.globalService.removeCharacters(
                            fzgfgnr_array[i].toUpperCase(),
                            17
                          ) +
                          "' ";
                      }

                      sql_where_filter += ") ";
                    }
                  } else {
                    if (filterText.length == 17) {
                      sql_where_filter +=
                        " AND " +
                        "UPPER(" +
                        key +
                        ")" +
                        " = '" +
                        this.globalService.removeCharacters(
                          filterText.toUpperCase(),
                          17
                        ) +
                        "' ";
                    } else {
                      sql_where_filter +=
                        " AND " +
                        "UPPER(" +
                        key +
                        ")" +
                        " LIKE '%" +
                        this.globalService.removeCharacters(
                          filterText.toUpperCase(),
                          17
                        ) +
                        "%' ";
                    }
                  }
                  break;
                }
                case "notContains": {
                  let fzgfgnr_array;

                  if (key == "FZDFGNR") {
                    filterText = filterText
                      .replace(/\s\s+/g, " ")
                      .replace(/[^a-zA-Z0-9 ;]/g, "")
                      .replace(/ /g, ";");

                    fzgfgnr_array = filterText.split(";");

                    if (fzgfgnr_array.length == 1) {
                      sql_where_filter +=
                        " AND " +
                        "UPPER(" +
                        key +
                        ")" +
                        " NOT LIKE '%" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "%' ";
                    } else {
                      sql_where_filter +=
                        " AND (" +
                        "UPPER(" +
                        key +
                        ")" +
                        " NOT LIKE '%" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "%' ";

                      for (var i = 1; i < fzgfgnr_array.length; i++) {
                        sql_where_filter +=
                          " OR " +
                          "UPPER(" +
                          key +
                          ")" +
                          " NOT LIKE '%" +
                          this.globalService.removeCharacters(
                            fzgfgnr_array[i].toUpperCase(),
                            17
                          ) +
                          "%' ";
                      }

                      sql_where_filter += ") ";
                    }
                  } else {
                    sql_where_filter +=
                      " AND " +
                      "UPPER(" +
                      key +
                      ")" +
                      " NOT LIKE '%" +
                      this.globalService.removeCharacters(
                        filterText.toUpperCase(),
                        17
                      ) +
                      "%' ";
                  }

                  break;
                }
                case "equals": {
                  let fzgfgnr_array;

                  if (key == "FZDFGNR") {
                    filterText = filter["filter"]
                      .replace(/\s\s+/g, " ")
                      .replace(/[^a-zA-Z0-9 ;]/g, "")
                      .replaceAll(" ", ";");

                    fzgfgnr_array = filterText.split(";");

                    if (fzgfgnr_array.length == 1) {
                      sql_where_filter +=
                        " AND  UPPER(" +
                        key +
                        ")" +
                        " = '" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "' ";
                    } else {
                      sql_where_filter +=
                        " AND (  UPPER(" +
                        key +
                        ")" +
                        " = '" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "' ";

                      for (var i = 1; i < fzgfgnr_array.length; i++) {
                        sql_where_filter +=
                          " OR UPPER(" +
                          key +
                          ")" +
                          " = '" +
                          this.globalService.removeCharacters(
                            fzgfgnr_array[i].toUpperCase(),
                            17
                          ) +
                          "' ";
                      }

                      sql_where_filter += ") ";
                    }
                  } else {
                    sql_where_filter +=
                      " AND " +
                      "UPPER(" +
                      key +
                      ")" +
                      " = '" +
                      this.globalService.removeCharacters(
                        filterText.toUpperCase(),
                        17
                      ) +
                      "' ";
                  }

                  break;
                }
                case "notEqual": {
                  let fzgfgnr_array;

                  if (key == "FZDFGNR") {
                    filterText = filter["filter"]
                      .replace(/\s\s+/g, " ")
                      .replace(/[^a-zA-Z0-9 ;]/g, "")
                      .replaceAll(" ", ";");

                    fzgfgnr_array = filterText.split(";");

                    if (fzgfgnr_array.length == 1) {
                      sql_where_filter +=
                        " AND  UPPER(" +
                        key +
                        ")" +
                        " <> '" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "' ";
                    } else {
                      sql_where_filter +=
                        " AND (  UPPER(" +
                        key +
                        ")" +
                        " <> '" +
                        this.globalService.removeCharacters(
                          fzgfgnr_array[0].toUpperCase(),
                          17
                        ) +
                        "' ";

                      for (var i = 1; i < fzgfgnr_array.length; i++) {
                        sql_where_filter +=
                          " OR UPPER(" +
                          key +
                          ")" +
                          " <> '" +
                          this.globalService.removeCharacters(
                            fzgfgnr_array[i].toUpperCase(),
                            17
                          ) +
                          "' ";
                      }

                      sql_where_filter += ") ";
                    }
                  } else {
                    sql_where_filter +=
                      " AND " +
                      "UPPER(" +
                      key +
                      ")" +
                      " <> '" +
                      this.globalService.removeCharacters(
                        filterText.toUpperCase(),
                        17
                      ) +
                      "' ";
                  }
                  break;
                }
                case "startsWith": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " LIKE '%" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      17
                    ) +
                    "' ";
                  break;
                }
                case "endsWith": {
                  sql_where_filter +=
                    " AND " +
                    "UPPER(" +
                    key +
                    ")" +
                    " LIKE '%" +
                    this.globalService.removeCharacters(
                      filterText.toUpperCase(),
                      17
                    ) +
                    "' ";
                }
                default: {
                  console.log("XXXX");
                }
              }
            }
            if (filter["filterType"] == "number") {
              switch (filter["type"]) {
                case "equals": {
                  sql_where_filter += " AND " + key + " = " + filterText + " ";
                  break;
                }
                case "notEquals": {
                  sql_where_filter += " AND " + key + " <> " + filterText + " ";
                  break;
                }
                case "lessThan": {
                  sql_where_filter += " AND " + key + " < " + filterText + " ";
                  break;
                }

                case "lessThanOrEqual": {
                  sql_where_filter += " AND " + key + " <= " + filterText + " ";
                  break;
                }

                case "greaterThan": {
                  sql_where_filter += " AND " + key + " > " + filterText + " ";
                  break;
                }

                case "greaterThanOrEqual": {
                  sql_where_filter += " AND " + key + " >= " + filterText + " ";
                  break;
                }
                case "inRange": {
                  sql_where_filter +=
                    " AND (" +
                    key +
                    " >= " +
                    filterText +
                    " AND " +
                    key +
                    " <= " +
                    filter["filterTo"] +
                    ") ";
                  break;
                }

                default: {
                  console.log("XXXX");
                }
              }
            }

            if (filter["filterType"] == "date") {
              switch (filter["type"]) {
                case "equals": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " = '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }
                case "notEquals": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " <> '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }
                case "lessThan": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " < '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }

                case "greaterThan": {
                  sql_where_filter +=
                    " AND " +
                    key +
                    " > '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' ";
                  break;
                }
                case "inRange": {
                  sql_where_filter +=
                    " AND (" +
                    key +
                    " >= '" +
                    moment(filter["dateFrom"]).format("DD.MM.YYYY") +
                    "' AND " +
                    key +
                    " <= '" +
                    moment(filter["dateTo"]).format("DD.MM.YYYY") +
                    "') ";
                  break;
                }

                default: {
                  console.log("XXXX");
                }
              }
            }
          });

          this.haupttabelleGrid.api.showLoadingOverlay();
          this.refresh_button_disable = true;

          this.column_sql_filter = sql_where_filter;
          this.refreshHaupttabelle();

          return;
        },
        1000
      );
    });
  }



  statusFormatter(params) {
    if (params.value == "STATUS_REGELPROZESS") {
      return this.translate.instant("Offen");
    }

    if (params.value == "STATUS_BEAUFTRAGT") {
      return this.translate.instant("SYSTEM_BEAUFTRAGT");
    }

    if (params.value == "STATUS_ERLEDIGT") {
      return this.translate.instant("SYSTEM_ERLEDIGT");
    }

    if (params.value == "STATUS_BESTAETIGT") {
      return this.translate.instant("SYSTEM_BESTAETIGT");
    }

    if (params.value == "STATUS_ABGELEHNT") {
      return this.translate.instant("SYSTEM_ABGELEHNT");
    }

    return params.value;
  }

  aktuellAktionTyp: string;
  aktuellAktionName: string;

  getFzgDetailsPopupData(dialogtyp: string, aktuellAktionName: string, manda: string, firma: string, refnr: any, title: string) {

    console.log("details_array");
    console.log(this.details_array);

    this.spinnerService.show();

    this.aktuellAktionTyp = dialogtyp;
    this.aktuellAktionName = aktuellAktionName;

    let params = new HttpParams();

    params = params.append("dialogtyp", dialogtyp);
    params = params.append("FZDMANDA", manda);
    params = params.append("FZDFIRMA", firma);
    params = params.append("FZDREFNR", refnr);

    this.dataService
      .call("PL0100CView", "getDialog", params)
      .subscribe((data) => {
        if (data != null) {
          this.spinnerService.hide();

          let random_id = "details_" + refnr + getRandomInt(1, 999999);

          let farbe = this.getWinboxColor(data.tabs[0].geloeschte, data.hatZweiOderMehrTabs);


          let winbox = new WinBox(title, {
            x: "center",
            fullscreen: false,
            y: "center",
            width: "90%",
            height: "80%",
            class: farbe + " no-full",

            onclose: () => {
              this.details_array = this.details_array.filter(function (obj) {
                return obj.winbox_id !== random_id;
              });
            },
          });

          this.details_array.push({
            FZDMANDA: manda,
            FZDFIRMA: firma,
            FZDREFNR: refnr,
            winbox: winbox,
            winbox_id: random_id,
            title: data.title,
            beschreibung: data.beschreibung,
            keyAllFelderList: data.keyAllFelderList,
            hatZweiOderMehrTabs: data.hatZweiOderMehrTabs,
            key_display: data.key_display,
            aktion: data.aktion,
            tabs: data.tabs,
            dialog_callback: null,
            object: data.json,
          });

          setTimeout(() => {
            winbox.mount(document.getElementById(random_id));
          }, 100);


          for (let tab_index in data.tabs) {
            let tab = data.tabs[tab_index];

            for (let content of tab.content) {
              for (let feld of content.felder) {
                this.execute_f4_function_init(
                  "",
                  feld.felder,
                  'list_f4',
                  feld,
                  tab
                )
              }

            }



            this.checkFelderPlausi(null, tab, tab.aktion);
          }

        }
      });
  }



  getWinboxColor(geloeschte, hatZweiOderMehrTabs) {
    let farbe = geloeschte ? "winbox-danger" : "winbox-primary";

    if (!geloeschte) {

      /*if (!hatZweiOderMehrTabs){

        farbe = "winbox-secondary"

      }  */
    }

    return farbe;
  }



  execute_f4_function(

    event: any,
    felder: string,
    aktion: string,
    feld: any,
    tab: any
  ) {
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tab.tabelle_id);

    params = params.append("json", JSON.stringify(tab.content));
    params = params.append("felder", felder);

    if (event.filterText)
      params = params.append("filtertext", event.filterText);

    this.dataService
      .call("PL0100CView", "executeAktionAufServerAll", params)
      .subscribe((data) => {

        let prev_datalist = feld.data_list;

        if (data != null) {
          if (data.hasOwnProperty("list")) {

            if (feld.value == null) {
              feld.data_list = data.list;
              return;
            }

            let found_list = data.list.filter((obj) => {
              return obj.value == feld.value;
            });

            if (feld.value != null && feld.value.toString().trim().length > 0 && found_list.length == 0) {

              let found_prev_list = prev_datalist.filter((prev_obj) => {
                return prev_obj.value == feld.value;
              });

              if (found_prev_list.length > 0) {
                data.list.push(found_prev_list[0]);
              } else {

                let splitted_val = feld.value.toString().split("¦"); //toString() kann nummerich sein

                let text_val = feld.value;
                if (splitted_val.length > 2) {
                  text_val =
                    "[" +
                    splitted_val[0] +
                    "-" +
                    splitted_val[1] +
                    "] " +
                    splitted_val[2];
                } else if (splitted_val.length > 1) {
                  text_val = "[" + splitted_val[0] + "] " + splitted_val[1];
                } else {
                  text_val = splitted_val[0];
                }

                const newItem = { text: text_val, value: feld.value };

                if (text_val != null && text_val.toString().trim().length > 0) {
                  data.list.push(newItem);
                }
              }
            }
          }
          feld.data_list = data.list;
        }
      });
  }

  execute_f4_function_general(event: any, details_object: any, aktion: string, feld: any, callType: string) {
    this.spinnerService.show();
    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", "PL0100");
    params = params.append("felder", feld.felder);

    params = params.append("json", JSON.stringify(details_object));
    //  params = params.append("params", feld);
    if (event.filterText)
      //  params = params.append("filtertext", event.filterText.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
      params = params.append("filtertext", event.filterText);
    const filtered = [];
    this.dataService.call('PL0100CView', 'executeAktionAufServerAll', params).subscribe((data) => {
      this.refresh_button_disable = false;
      if (data != null) {

        /*         if (callType == 'onShow') {
                  if (data.list.length > 20) {
                    return;
                  }
                } */

        feld.data_list = data.list;
        //alert(feld.data_list.length)

        let result = feld.data_list.filter(function (obj) {
          return obj.value === feld.value;
        });

        if (result.length == 0) {

          let splitted_val = feld.value.split('¦');
          let text_val = feld.value;

          if (splitted_val.length > 1) {
            text_val = "[" + splitted_val[0] + "] " + splitted_val[1];
          }

          if (text_val.trim().length > 0) {
            const newItem = { text: text_val, value: feld.value };
            feld.data_list.push(newItem);
          }
        }

        console.log(data);
      }


    })
  }


  checkNewFahrzeugPflichtfelder(fzgadd) {
    for (let [key, value] of Object.entries(fzgadd.object)) {
      if (fzgadd.object[key].value == null || fzgadd.object[key].value.trim() == "") {
        return true;
      }
    }
    return false;

  }


  getAdressdatenCurrentFahrzeug(details) {
    this.getAdressenPopupData(
      details.FZDMANDA,
      details.FZDFIRMA,
      details.FZDREFNR,
      this.translate.instant("ADRESSDATEN")
    );
  }

  execute_f4_function_init(
    filterText: string,
    felder: string,
    aktion: string,
    feld: any,
    tab: any
  ) {

    let feld_value = feld.value;

    if (tab.aktion == "NEU") {
      if (feld.value == "" || feld.value == 0)
        return;
    }

    let params = new HttpParams();
    params = params.append("aktion", aktion);
    params = params.append("name", tab.tabelle_id);
    params = params.append("felder", felder);
    params = params.append("value_key", feld.value);
    params = params.append("json", JSON.stringify(tab.content));

    if (filterText) params = params.append("filtertext", filterText);

    this.dataService
      .call("PL0100CView", "executeAktionAufServerAll", params)
      .subscribe((data) => {
        if (data != null) {


          feld.data_list = data.list;

          if (feld.data_list.length == 1) {
            if (feld.data_list[0].value == "¦") {
              feld.value = "";
              feld.data_list = [];
              return;
            }
          }

          if (feld.data_list.length == 0) {
            if (feld_value != "") {
              const newItem = { text: "[" + feld_value + "] " + feld_value, value: feld_value };
              feld.data_list.push(newItem);
            }
          }
        }
      });

    this.feld_init(feld);
  }


  selectGetData(list, value) {

    if (list.length == 0) {
      const newItem = { text: value, value: value };
      list.push(newItem);
    }


    return list;
  }


  checkIfServiceInList(dienstleistung, list) {

    if (dienstleistung.DLFOPTIO_DLFAUKDN == null) {
      return;
    }

    let result = list.filter((obj) => {
      return obj.DLFOPTIO_DLFAUKDN === dienstleistung.DLFOPTIO_DLFAUKDN;
    });

    if (result.length == 0) {
      let text = dienstleistung.DLFTEXT1 + " (" + dienstleistung.DLFOPTIO + ") - " + dienstleistung.DLFAUKDN;
      let value = dienstleistung.DLFOPTIO + "_" + dienstleistung.DLFAUKDN;
      const newItem = { text: text, value: value };
      list.push(newItem);
    }
  }



  selectMarkupReady(feld: any, event) {

    return;


    if (!feld.feld.data_list_exist.startsWith("F4HINZ")) {
      return;
    }

    const inputCont = event.target.querySelector('.mbsc-sel-filter-cont');
    const input = event.target.querySelector('input');



    const btn = document.createElement('button');
    btn.textContent = 'Hinzufügen';
    btn.classList.add('mbsc-btn', 'add-btn');


    inputCont.appendChild(btn);
    this.addBtn = btn;

    btn.onclick = () => {
      let value = input.value.trim();

      if (value == "")
        return;

      for (var i = 0; i < feld.data_list.length; i++) {
        if (feld.data_list[i].value == value) {
          return;
        }
      }

      if (value.length > feld.length) {
        this.alertService.addToast_Error("Fehler", "Feld entspricht nicht der vorgegebenen Länge");
        return;
      }
      const newItem = { text: value, value: value };
      feld.data_list.push(newItem);
    };
  }


  checkDataList(feld, data_list) {

    let result = data_list.filter((obj) => {
      return obj.value === feld.value;
    });

    if (result.length == 0) {
      const newItem = { text: feld.value, value: feld.value };
      data_list.push(newItem);
    }

    return data_list;
  }


  aktionAufServer(dialog: any, tab: any, form: any, tabGrid: any) {

    tab.form_submitted = true;
    if (tab.aktion == "LOESCHEN") {
    } else {
      if (!(form && form.valid)) {
        this.alertService.addToast_Warning(
          "Warnung",
          this.translate.instant("Überprüfen Sie die Pflichtfelder")
        );
        return;
      }
    }

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("aktion", this.aktuellAktionTyp);
    params = params.append("filter", '');
    params = params.append("name", "PL0100");
    params = params.append("json", JSON.stringify(tab.content));

    this.dataService.call('PL0100CView', 'crudAktionAufServer', params).subscribe((data) => {

      this.refresh_button_disable = false;

      if (data != null) {

        //  console.log("crudAktionAufServer");
        this.refreshHaupttabelle();


        if (dialog.winbox != null) {

          dialog.winbox.close();
        }
        let error = data.error;
        if (error == "") {
          this.alertService.addToast_Success(
            "Erfolgreich",
            data.message
          );

        } else {
          this.alertService.addToast_Error(
            "Fehler",
            error
          );
        }
        return;
      }
    })
  }


  execute_f4_onChange(feld, tab) {
    const all_ref = feld.all_ref;

    if (all_ref == "" || all_ref.startsWith("FRONTEND")) {
      return;
    }

    let all_ref_A = all_ref.split(";");
    let callback = (data) => {
      if (data.list && data.list.length > 0) {
        let struktur = data.list[0];

        for (const key in struktur) {
          let ref = this.sucheFelderRef(key, tab.content);
          if (ref) {
            ref.value = struktur[key];

            this.execute_f4_function_init(
              ref.value,
              ref.felder,
              "list_f4",
              ref,
              tab
            );
          }
        }
      }
    };

    let ref1, ref2;
    if (all_ref_A.length > 1) {
      ref1 = [all_ref_A[0]];
      ref2 = [all_ref_A[1]];
    } else {
      ref1 = all_ref;
      ref2 = ref1;
    }

    if (ref1 == "true") {
      // Hier sollte die tabelle Name sein.
   //   alert("zu loeschen 45")
      return;
    }

    let feldParam = null;
    if (feld) {
      feldParam = feld.value;
    }
    this.executeAktionAufServerAllFunc(
      ref1,
      "all",
      "getAlleFelder",
      feldParam,
      ref2,
      JSON.stringify(tab.content),
      callback
    );
  }



  getEmptyAdressdaten() {
    return {
      'ABSENDER_ACTIVE': false,
      'EMPFAENGER_ACTIVE': false,
      'LIEFERUNG_ACTIVE': false,
      'ABSENDER_NUMMER': '',
      'FZDABSKD': '',
      'FZDLIEST': '',
      'FZDHERST': '',
      'LIEFERUNG_ORT_LIST': [

      ],
      'FZDLIEOR': '',
      'FZDLIEKD': '',
      'ABSENDER': '',
      'LIEFERUNG_ORT': '',
      'FZDABSBO': '',
      'ABSENDER_ORT_LIST': [
      ],
      'FZDABSBK': '',
      'LIEFERUNG': '',
      'FZDEMPN3': '',
      'FZDEMPN2': '',
      'FZDEMPAD': '',
      'FZDEMPN1': '',
      'FZDLIEPL': '',
      'FZDLIEHA': '',
      'ABSENDER_ORT': '',
      'EMPFAENGER_NUMMER_LIST': [

      ],
      'FZDLIELA': '',
      'EMPFAENGER_ORT_LIST': [
      ],
      'FZDABSN3': '',
      'FZDABSN2': '',
      'FZDABSAD': '',
      'FZDABSN1': '',
      'FZDLIEN3': '',
      'FZDLIEN2': '',
      'LIEFERUNG_NUMMER_LIST': [
      ],
      'EMPFAENGER_ORT': '',
      'FZDLIEAD': '',
      'FZDLIEN1': '',
      'FZDEMPPL': '',
      'EMPFAENGER_NUMMER': '',
      'FZDEMPHA': '',
      'FZDEMPLA': '',
      'LIEFERUNG_NUMMER': '',
      'FZDTOUNR': '0',
      'FZDABSPL': '',
      'FZDABSHA': '',
      'FZDEMPST': '',
      'FZDEMPOR': '',
      'EMPFAENGER': '',
      'FZDABSLA': '',
      'FZDEMPKD': '',
      'FZDEMPBO': '',
      'FZDABSOR': '',
      'ABSENDER_NUMMER_LIST': [

      ],
      'FZDABSST': '',
      'FZDEMPBK': ''
    }
  }
  getSpalteClass(spalten_anzahl) {
    if (spalten_anzahl == 1) {
      // alert(spalten_anzahl);
      return "mbsc-col-md-12 mbsc-col-12";
    }

    if (spalten_anzahl == 2) {
      //  alert(spalten_anzahl);
      return "mbsc-col-md-6 mbsc-col-12";
    }

    if (spalten_anzahl == 3) {
      //    alert(spalten_anzahl);
      return "mbsc-col-md-4 mbsc-col-12";
    }

    return "mbsc-col-md-6 mbsc-col-12";
  }


  getErrorMessage(field: string, form: any) {
    const formCtrl = form.control;
    let message = "";
    if (formCtrl) {
      const ctrl = formCtrl.get(field);
      if (ctrl && ctrl.errors) {
        for (const err in ctrl.errors) {
          if (!message && ctrl.errors[err]) {
            return this.translate.instant(field) + " ist erforderlich!";
          }
        }
      }
      return message;
    }
  }


  feld_init(feld: any) {
    if (feld.key && feld.value_previous == null) {
      feld.value_previous = feld.value;
    }
  }

  felder_parameter_dinamic_A: any[] = null;
  onGridReady_tabGrid(dialog: any, tab: any, tabGrid) {
    // DOM Referenz von Grid in Struktur speichern
    tab.tabGrid = tabGrid;

    if (tab.tabelle_id == "") {
      return;
    }

    tab.getRowId = (params: GetRowIdParams) => {
      return params.data.ROW_NUMBER;
    }

    //   this.setTabGridContent(dialog, tab);
  }



  sucheFelderRef(felder_name: string, json: any) {
    if (felder_name == "")
      return null;


    for (let i = 0; i < json.length; i++) {
      if (json[i].felder) {
        for (let u = 0; u < json[i].felder.length; u++) {
          let ref = json[i].felder[u];
          if (ref)
            if (ref.felder == felder_name) {
              return ref;
            }
        }
      }
    }
    return null;
  }


  setInfo(ref_original: string, json: any) {
    if (ref_original == "")
      return "";
    //alert(JSON.stringify(ref_original));

    let ref = this.sucheFelderRef(ref_original, json);
    if (ref == null)
      return "";
    if (ref.hasOwnProperty("data_list")) {
      if (ref.data_list.length > 0) {
        let list = ref.data_list.filter((obj) => { return obj.value == ref.value });
        if (list.length == 0) {
          return ref.value;
        }
        return list[0].text;
      }
    }
    return ref.value;


    return "";
  }

  getValue(ref_original: string, json: any) {
    if (ref_original == "")
      return null;
    let ref = this.sucheFelderRef(ref_original, json);
    if (ref == null)
      return null;
    return ref.value;
  }


















}


//___________________________________________________________________________________________________________________________________________________________
function gridBetriebspunktFormatter(params) {
  try {
    let node = params.node.allLeafChildren[0];

    return params.value + "(" + node.data.BPKBEZ35 + ")";
  } catch (e) { }

  return params.value + " (BETRIEBSPUNKT_BEZEICHNUNG)";
}

function serviceLiterFormatter(params) {
  try {
    if (params.value == undefined || params.value == "0" || params.value == 0) {
      return "";
    }

    let node = params.node.allLeafChildren[0];

    return params.value + " Liter";
  } catch (e) { }
  return params.value + " Liter";
}

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function euCellRenderer(params) {
  if (params.value !== undefined) {
    if (params.value == "0001-01-01") {
      return "-";
    }
    return moment(params.value).format("DD.MM.YYYY");
  }
}

function euDateFormatter(params) {
  return (
    params.value.substring(8, 10) +
    "." +
    params.value.substring(5, 7) +
    "." +
    params.value.substring(0, 4)
  );
}

