import { RowNode } from 'ag-grid-community';
import { DownloadDocumentButtonRendererComponent } from './download.document.button.renderer.component';
import { DownloadPictureButtonRendererComponent } from './download.picture.button.renderer.component';
import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';
import { formatDate, registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';

declare var $;
declare var moment;

@Component({
  selector: 'app-fahrzeugaskunft',
  templateUrl: './fahrzeugauskunft.component.html',
})

export class FahrzeugauskunftComponent implements OnInit {


  @ViewChild('haupttabelleGrid') haupttabelleGrid;
  @ViewChild('sperrenGrid') sperrenGrid;
  @ViewChild('lagerGrid') lagerGrid;
  @ViewChild('damagesGrid') damagesGrid;
  @ViewChild('picturesGrid') picturesGrid;
  @ViewChild('documentsGrid') documentsGrid;
  @ViewChild('servicesGrid') servicesGrid;



  @HostListener('window:resize', ['$event'])
  onResize(event) {

    this.haupttabelleGrid.api.sizeColumnsToFit();


    if (this.status_list.length > 0) {
      setTimeout(() => {
        $('.scroller').each(function () {
          $(this).slimScroll({
            height: ($('.ibox-dynamic-column-height').height() - 100) + "px",
            color: $(this).attr('data-color') || '#71808f',
            railOpacity: '0.9',
            size: '4px',
          });
        });
      }, 200);
    }
  }


  getRowNodeId;
  rowGroupPanelShow;
  haupttabelle_defaultColDef;
  serviceGrid_defaultColDef;
  lagerGrid_defaultColDef;
  sperrenGrid_defaultColDef;

  haupttabelle_columnTypes;
  services_contextMenuItems;
  servicepakete_contextMenuItems;
  haupttabelle_contextMenuItems;
  hauptTabs_berechtigung: any;
  ignore_filter_sql = false;
  hauptTabs_speichern_berechtigung: any;
  hauptTabs_bearbeiten_berechtigung;
  readonly hauptTabs_ServicesPaket = 0;
  haupttabelle_selectedRow = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  // schadenfoto_modal = {'pictureUrl' : null,  'fileName' : '', 'FSZBEREI' : '', 'FSZPOS': '', 'SCHBEZEI' : ''};
  // zusatzbild_modal = {'pictureUrl': null, 'fileName' : '', 'HAPHAENR' : null,  'HAPSAART' : '', 'PARTEXT' : ''};

  schadenfoto_modal = { 'pictureUrl': null, 'fileName': '', 'FSZBEREI': '', 'FSZPOS': '', 'SCHBEZEI': '', 'init': null };
  zusatzbild_modal = { 'pictureUrl': null, 'fileName': '', 'HAPHAENR': null, 'HAPSAART': '', 'PARTEXT': '', 'init': null };

  referenznummer_tabheader = "";
  haupttabelle_anzahl_auftraege = "-";
  haupttabelle_columnDefs;
  haupttabelle_rowData: any[];
  haupttabelle_rowSelection;
  selectedTab = null;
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
  rerender = false;

  lager_contextMenuItems;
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
  lieferadressen: any;
  lieferadresse_beschreibung = "-";
  serviceList: any;
  servicePaketList: any;
  haendler_beschreibung = "-";
  selectedServicepakete = [];
  selectedStornierService = [];
  selectedStornierServicePaket = [];
  information_kaeufer = "-";
  information_verkaeufer = "-";
  information_termindatum = "-";
  information_eingang = "-";
  information_farbe = "-";
  information_liefername = "";
  information_lieferstrasse = "";
  information_lieferort = "";
  information_fahrgestellnummer = "-";
  information_typbezeichnung = "-";
  selectedFahrzeuge = [];
  currentFahrzeug: any;
  haendler_adressen: any;
  termin_zeiten: any;
  status_list = [];
  excelStyles;
  indexLieferadresse = null;
  indexHaendler = null;
  selectedTermindatum: "";
  selectedTerminzeit: "0000";
  inputKaeufer = "";
  inputVerkaeufer = "";
  ServiceAnlegenisClicked = false;
  PaketAnlegenisClicked = false;
  sideBar;
  current_index = 1;
  anzahl_fahrzeuge;
  schaeden_schadensarten_bez_object = {};
  damages_frameworkComponents: { downloadPictureButtonRenderer: any; };
  pictures_frameworkComponents: { downloadPictureButtonRenderer: any; };
  documents_frameworkComponents: { downloadDocumentButtonRenderer: any; };
  general_fahrzeug_info: any;
  column_sql_filter = "";
  filter_save: any;
  refresh_button_disable = false;
  countDamagePics = 0;






  constructor(private translate: TranslateService, private _script: ScriptLoaderService, public globalService: GlobalService, private dataService: DataService, private alertService: AlertService,
    private spinnerService: NgxLoadingSpinnerService) {
    this.haupttabelle_rowSelection = "multiple";
    this.rowGroupPanelShow = "always";



    registerLocaleData(localeDe, 'de');


    this.sideBar = {
      toolPanels: [

        {
          id: 'filters',
          labelDefault: this.translate.instant("ERWEITERTER_FILTER"),
          labelKey: 'filters',
          flex: 1,
          iconKey: 'filter',
          toolPanel: 'agFiltersToolPanel',
        }
      ],
      position: 'left',
      //   defaultToolPanel: 'filters'
    }

    this.excelStyles = [
      {
        id: 'header',
        interior: {
          color: '#800001',
          pattern: 'Solid',

        },
        font: {
          bold: true,
          color: '#F5F5F5'
        }
      }
    ];






    this.sperren_columnDefs = [
      {
        headerName: this.translate.instant('SPERRCODE'),
        field: 'FZHSPCOD',
        width: 150,
        cellStyle: {
          'font-weight': '700'
        }
      },
      {
        headerName: this.translate.instant('SPERRE'),
        field: 'HOLBEZ50',
        width: 300,
        cellStyle: {
          'font-weight': '700'
        }
      },
      {
        headerName: this.translate.instant('SPERRDATUM'),
        field: 'FZHSPDAT',
        valueFormatter: euCellRenderer,
        cellStyle: {
          'font-weight': '700'
        }
      },
      {
        headerName: this.translate.instant('FREIGABEDATUM'),
        field: 'FZHFRDAT',
        valueFormatter: euCellRenderer,
        cellStyle: {
          'font-weight': '700'
        }
      }
    ];


    this.services_rowClassRules = {
      "cis-primary-background-white-color": function (params) {
        if (params.data == null) {
          return true;
        }
      }
    }


    this.lager_rowClassRules = {
      "cis-primary-background-white-color": function (params) {
        if (params.data == null) {
          return true;
        }
      }
    }


    this.damages_rowClassRules = {
      "cis-primary-background-white-color": function (params) {
        if (params.data == null) {
          return true;
        }
      }
    }



    this.services_localeText = {
      noRowsToShow: this.translate.instant('KEINE_DL_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.servicepakete_localeText = {
      noRowsToShow: this.translate.instant('KEINE_DL_PAKETE_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.lager_localeText = {
      noRowsToShow: this.translate.instant('KEINE_LAGER_DL_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.sperren_localeText = {
      noRowsToShow: this.translate.instant('KEINE_SPERREN_FUER_FAHRZEUG_GEFUNDEN'),
    };



    this.pictures_frameworkComponents = {
      downloadPictureButtonRenderer: <{ new(): DownloadPictureButtonRendererComponent }>DownloadPictureButtonRendererComponent,
    }


    this.damages_frameworkComponents = {
      downloadPictureButtonRenderer: <{ new(): DownloadPictureButtonRendererComponent }>DownloadPictureButtonRendererComponent,
    }


    this.documents_frameworkComponents = {
      downloadDocumentButtonRenderer: <{ new(): DownloadDocumentButtonRendererComponent }>DownloadDocumentButtonRendererComponent,
    }

    this.services_autoGroupColumnDef = {
      headerName: this.translate.instant("SERVICE_BETRIEBSPUNKTE"),
      cellRendererParams: { suppressCount: true }
    };


    this.lager_autoGroupColumnDef = {
      headerName: this.translate.instant("LAGER_BETRIEBSPUNKTE"),
      cellRendererParams: { suppressCount: true }
    };


    this.damages_autoGroupColumnDef = {
      headerName: this.translate.instant("SCHADEN_KATEGORIE"),
      cellRendererParams: { suppressCount: true }
    };

    this.documents_autoGroupColumnDef = {
      headerName: this.translate.instant("DOKUMENT_KATEGORIE"),
      cellRendererParams: { suppressCount: true }
    };


    this.sperren_rowClassRules = {
      "sperre-aufgehoben": function (params) {
        if (params.node.data.FZHFRDAT != '0001-01-01')
          return true;

      },
      "sperre-aktiv": function (params) {
        if (params.node.data.FZHFRDAT == '0001-01-01')
          return true;
      }
    }




    this.serviceGrid_defaultColDef = {
      suppressMenu: true
    };

    this.lagerGrid_defaultColDef = {
      suppressMenu: true
    };

    this.sperrenGrid_defaultColDef = {
      suppressMenu: true
    };


    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
      sortable: true,
      floatingFilter: true,
      filterParams: {
        suppressAndOrCondition: true
      },
      enableRowGroup: true,
      suppressMenu: false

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
          }
        }

      }
    }

    this.getRowNodeId = function (data) {
      return data.FZDREFNR;
    };


    this.haupttabelle_contextMenuItems = (params) => {
      return [];
    };

  }


  nextFahrzeug_rechts() {
    this.current_index++;

    if (this.current_index >= this.selectedFahrzeuge.length) {
      this.current_index = this.selectedFahrzeuge.length;
    }
    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab);
    this.get_Status();

  }


  nextFahrzeug_links() {
    this.current_index--;

    if (this.current_index <= 1) {
      this.current_index = 1;
    }

    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab)
    this.get_Status();

  }


  ngOnInit() {

    //    this._script.load('./assets/js/scripts/form-plugins.js');
    let PROGRAMM_Auftragverwaltung = 43;


    this.getProgsBerechtigungForUser(PROGRAMM_Auftragverwaltung)


    setTimeout(() => {

      this.set_HauptTabelle();

    }, 300);
  }




  ngAfterViewInit(): void {


    $('#date_termin .input-group.date').datepicker("destroy");

    $('#date_termin .input-group.date').datepicker({
      todayBtn: "linked",
      keyboardNavigation: false,
      forceParse: false,
      language: "de",
      calendarWeeks: true,
      format: 'dd.mm.yyyy',
      autoclose: true
    });




  }

  set_HauptTabelle() {


    if (this.haupttabelleGrid.api !== undefined) {
      // var filters = this.haupttabelleGrid.api.getFilterModel();
      var selectedRows = this.haupttabelleGrid.api.getSelectedRows();
    }

    /*
        setTimeout(() => {
          $('[href="#tab-' + this.selectedTab + '"]').tab('hide');
        }, 100);
        */

    let params = new HttpParams();
    params = params.append("column_sql_filter", encodeURIComponent(this.globalService.encrypt(this.column_sql_filter)));
    this.dataService.call('FahrzeugauskunftView', 'getHauptTabelle_NEU', params).subscribe((data) => {

      this.haupttabelleGrid.api.hideOverlay();
      this.refresh_button_disable = false;

      console.log(data.columndef);
      console.log(data.rowdata);

      if (data != null) {

        if (this.haupttabelle_columnDefs == null) {
          this.haupttabelle_columnDefs = data.columndef;

          for (let columndef of this.haupttabelle_columnDefs) {

            if (columndef.field == 'VERFOLGUNG_STATUS') {
              columndef.headerName = this.translate.instant("STATUS");
              /*  columndef.valueGetter = params => {
              return this.translate.instant(params.data.VERFOLGUNG_STATUS);
              } */

              columndef.cellRenderer = 'agGroupCellRenderer',
                columndef.cellRendererParams = {
                  innerRenderer: this.cellRendererStatus.bind(this)
                }
              columndef.minWidth = 105;
              columndef.maxWidth = 130;
            }






            if (columndef.field == 'FZDFGNR') {

              if (this.haupttabelle_columnDefs.filter(x => x.field == 'VERFOLGUNG_STATUS').length <= 0) {
                columndef.cellRenderer = this.cellRendererFahrgestellnummer.bind(this);
                columndef.minWidth = 285;

              } else {
                columndef.minWidth = 160;
              }

              //  columndef.cellClass =  "cis_fahrgestellnummer";
              columndef.sortable = "true";
              columndef.filterParams = {
                textCustomComparator: function (filter, value, filterText) {
                  var filterTextLoweCase = filterText.toLowerCase();
                  var valueLowerCase = value.toString().toLowerCase().trim();

                  this.ignore_filter_sql = true;

                  switch (filter) {
                    case 'contains':
                      const filterValuesToInclude = filterTextLoweCase.split(';');
                      return value => filterValuesToInclude.some(element => valueLowerCase.includes(element));

                    case 'notContains':
                      const filterValuesToExclude = filterTextLoweCase.split(';');
                      return value => !(filterValuesToExclude.some(element => valueLowerCase.includes(element)));
                    case 'equals':
                      const filterValuesEquals = filterTextLoweCase.split(';');
                      return value => !(filterValuesEquals.some(element => valueLowerCase === element));

                    case 'notEqual':
                      const filterValuesNotEquals = filterTextLoweCase.split(';');
                      return value => !(filterValuesNotEquals.some(element => valueLowerCase !== element));
                    case 'startsWith':
                      return valueLowerCase.indexOf(filterTextLoweCase) === 0;
                    case 'endsWith':
                      var index = valueLowerCase.lastIndexOf(filterTextLoweCase);
                      return index >= 0 && index === (valueLowerCase.length - filterTextLoweCase.length);
                    default:
                      // should never happen
                      console.warn('invalid filter type ' + filter);
                      return false;
                  }
                }
              }

            }

            if (columndef.field.includes("FIRMA")) {
              columndef.minWidth = 90;
            }

            if (columndef.field.includes("HERST")) {
              columndef.maxWidth = 90;
            }

            if (columndef.field.includes("REFNR")) {
              columndef.maxWidth = 120;
            }

            if (columndef.field.includes("LIEPL")) {
              columndef.maxWidth = 80;
            }

          }
          this.addFilterChangeEvent();
        }


        if (this.haupttabelleGrid.api !== undefined) {
          var filters = this.haupttabelleGrid.api.getFilterModel();
        }

        console.log(filters);

        for (let rowdata of data.rowdata) {
          if (rowdata.hasOwnProperty("VERFOLGUNG_STATUS")) {
            rowdata.VERFOLGUNG_STATUS = this.translate.instant(rowdata.VERFOLGUNG_STATUS);
          }
        }


        this.haupttabelleGrid.api.setRowData(data.rowdata);

        this.haupttabelleGrid.api.setFilterModel(filters);

        this.haupttabelleGrid.api.forEachNode((node: RowNode, index: number) => {
          // adapt with you own unique role-id rule
          const selectNode = selectedRows.some((row) => { return row.FZDREFNR === node.data.FZDREFNR; });

          if (selectNode) {
            node.setSelected(true, false);
          }
        });

        setTimeout(() => {
          this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 200);

        this.haupttabelle_anzahl_auftraege = this.haupttabelleGrid.api.getDisplayedRowCount();

      }

    })
  }

  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null) {
        this.hauptTabs_berechtigung = data[4];
        this.hauptTabs_bearbeiten_berechtigung = data[21];

        //        console.log("Berechtigung" + this.hauptTabs_bearbeiten_berechtigung);

        // this.selectedTab = parseInt(this.hauptTabs_berechtigung.indexOf("1"));
        // $('[href="#tab-' + this.selectedTab + '"]').tab('show');
      }
    })
  }



  getZipFileSchadensbilder() {

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZDFGNR', this.currentFahrzeug.FZDFGNR);

    this.dataService.call('FahrzeugauskunftView', 'getZIPSchadensbilder', params).subscribe((data) => {


      this.spinnerService.hide();

      if (data != null) {

        if (data.hasOwnProperty("zipFileBase64")) {
          this.downloadZipSchadensbilder(data.zipFileBase64);

        }
      }
    })
  }



  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function (column) {
      allColumnIds.push(column.colId);
    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }





  haupttabelle_onSelectionChanged() {

    // this.haupttabelle_selectedRow = null;

    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length == 0) {
      this.haupttabelle_selectedRow = null;
    }

    this.selectedFahrzeuge = [];


    selectedRows.forEach(selectedRow => {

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
        FZGTYPBE: selectedRow.FZGTYPBE

      };

      this.selectedFahrzeuge.push(obj);

      this.haupttabelle_selectedRow = selectedRow;



      if (this.selectedTab == null) {
        this.selectedTab = 0;
      }

      setTimeout(() => {
        $('[href="#tab-' + this.selectedTab + '"]').tab('show');
      }, 100);

    })


    if (this.selectedFahrzeuge.length < this.current_index && this.selectedFahrzeuge.length > 0) {
      this.current_index = this.selectedFahrzeuge.length;
    }

    if (this.haupttabelle_selectedRow != null) {
      this.selectedFahrzeuge.reverse();

      this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

      this.tabClicked(this.selectedTab);
      this.get_Status();
    }
  }


  refreshHaupttabelle() {
    //   this.haupttabelle_selectedRow = null;


    this.information_kaeufer = "-";
    this.information_verkaeufer = "-";
    this.information_termindatum = "-";
    this.information_eingang = "-";
    this.information_liefername = "-";
    this.information_fahrgestellnummer = "-";

    this.status_list = [];

    // this.haupttabelleGrid.api.deselectAll();

    this.set_HauptTabelle();
  }


  onExcelExport(only_selected) {

    var timeDate = formatDate(new Date(), 'yyyy.MM.dd_hh.mm.ss', 'de');

    console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName: "YMS_" + this.translate.instant("FAHRZEUGAUSKUNFT") + "_" + timeDate + ".xlsx",
      sheetName: this.translate.instant("FAHRZEUGAUSKUNFT"),
      onlySelected: only_selected
    }

    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }



  onFilterTextBoxChanged() {
    var tmpObject = <HTMLInputElement>document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

  get_Status() {

    let params = new HttpParams();
    params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
    params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);


    this.dataService.call('FahrzeugauskunftView', 'getStatus_List', params).subscribe((data) => {

      if (data != null) {

        data.forEach((element => {
          /*
          CisBauf
          CisAuf
          CISZol
          CisLaAb
    */
          if (element.PROGRAM.toUpperCase().includes("CISBAUF")) {
            element.PROGRAM = this.translate.instant("BEAUFTRAGUNGEN");
          } else if (element.PROGRAM.toUpperCase().includes("CISAUF")) {
            element.PROGRAM = this.translate.instant("AUFTRAGSVERWALTUNG");
          }
          else if (element.PROGRAM.toUpperCase().includes("CISZOL")) {
            element.PROGRAM = this.translate.instant("13.20_FREIGABEN");
          } else if (element.PROGRAM.toUpperCase().includes("CISLAAB")) {
            element.PROGRAM = this.translate.instant("LAGERABRUF");
          }
          else if (element.PROGRAM.toUpperCase().includes("CISSANF")) {
            element.PROGRAM = this.translate.instant("SERVICEANFORDERUNGEN");
          }
          else {
            element.PROGRAM = this.translate.instant("UNBEKANNT");
          }

        }));

        this.status_list = data;

        if (this.status_list.length > 0) {
          setTimeout(() => {
            $('.scroller').each(function () {
              $(this).slimScroll({
                height: ($('.ibox-dynamic-column-height').height() - 100) + "px",
                color: $(this).attr('data-color') || '#71808f',
                railOpacity: '0.9',
                size: '4px',
              });
            });
          }, 200);
        }

      }
    })

  }


  tabClicked(tabid) {

    this.selectedTab = tabid;

    switch (this.selectedTab) {
      case 0: {

        this.getAllgemeinInfo()
        break;
      }

      case 1:
        {

          this.get_Dienstleistungen();
          break;
        }

      case 2: {
        this.get_Lager_Dienstleistungen();
        break;
      }

      case 3:
        {
          this.get_Sperren();
          break;
        } case 4:
        {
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

    }
  }



  get_Lager_Dienstleistungen() {


    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('FahrzeugauskunftView', 'getTabLagerdienstleistungen', params).subscribe((data) => {

      if (data != null) {

        if (this.lager_columnDefs == null) {


          if (this.lager_columnDefs == null) {

            for (let columndef of data.columndef) {

              if (columndef.field == 'LADBEPKT') {
                columndef.rowGroup = true;
                columndef.hide = true;
                columndef.valueFormatter = gridBetriebspunktFormatter;
              }

              if (columndef.field == 'DILBEZ25') {
                columndef.minWidth = 250;
                columndef.tooltip = (params) => params.value;
                columndef.cellClass = "cis-primary-color";
              }

              if (columndef.type == 'euDateColumn') {
                columndef.valueFormatter = euCellRenderer;
              }
            }

            this.lager_columnDefs = data.columndef;
          }





        }

        this.lagerGrid.api.setRowData(data.rowdata);
        this.lagerGrid.api.setHeaderHeight(23);

        console.log("LAGER JSON");
        console.log(data);


        setTimeout(() => {
          this.lagerGrid.api.sizeColumnsToFit();
        }, 180);


      }
    })
  }


  get_Dokumente() {


    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    params = params.append('FZDFGNR', this.currentFahrzeug.FZDFGNR);

    this.dataService.call('FahrzeugauskunftView', 'getTabDokumente', params).subscribe((data) => {

      if (data != null) {

        if (this.documents_columnDefs == null) {

          data.document_list.columndef.push({
            maxWidth: 75,
            field: "DOWNLOAD",
            headerName: "",
            cellRenderer: 'downloadDocumentButtonRenderer',
            cellRendererParams: {
              onClick: this.onDocumentDownloadButtonClick.bind(this),
              label: 'Click 1'
            }
          });


          for (let columndef of data.document_list.columndef) {

            if (columndef.field == 'FSPKATEG') {
              columndef.rowGroup = true;
              columndef.hide = true;
              columndef.maxWidth = 145;
              columndef.cellClass = "cis-primary-color";
              columndef.valueFormatter = this.gridSchadenskategorieFormatter.bind(this);
            }

            if (columndef.field == 'FSPPROT') {
              columndef.minWidth = 160;
              columndef.cellClass = "cis-primary-color";
              columndef.maxWidth = 160;
              columndef.valueFormatter = this.gridDocumentNameFormatter.bind(this);
            }


            if (columndef.field == 'FSPERSDA') {
              columndef.minWidth = 160;
              columndef.maxWidth = 160;
              columndef.valueFormatter = (params) => {
                return moment(params.data.FSPERSDA).format('DD.MM.YYYY') + " " + params.data.FSPERSZE.substring(0, 5);
              }
            }

            if (columndef.field == 'FSPERSZE') {
              columndef.hide = true;
              columndef.minWidth = 115;
              columndef.maxWidth = 115;
            }

            if (columndef.field == 'FSPKUSER') {
              columndef.minWidth = 125;
              columndef.maxWidth = 125;
            }


            if (columndef.field == 'SPMEMPF') {

              columndef.tooltip = (params) => params.value;
              columndef.valueFormatter = (params) => {

                if (params.data.SPMSNDDA == null) {
                  return "-";
                }
              }


              columndef.cellClass = (params) => {

                if (params.data.SPMSNDDA == '0001-01-01' || params.data.SPMSNDDA == null) {
                  return "cis_status_fehlgeschlagen";
                } else {
                  return "cis_status_erledigt";
                }
              }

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
    })
  }



  get_Schaeden() {


    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDFGNR', this.currentFahrzeug.FZDFGNR);

    this.dataService.call('FahrzeugauskunftView', 'getTabSchaeden', params).subscribe((data) => {

      if (data != null) {

        console.log(data);

        this.schaeden_schadensarten_bez_object = data.schadensarten_bezeichnung;

        if (this.damages_columnDefs == null) {


          data.schaeden_list.columndef.push({
            maxWidth: 75,
            field: "SCHADENSFOTO",
            headerName: "",
            cellRenderer: 'downloadPictureButtonRenderer',
            cellRendererParams: {
              onClick: this.onDamagePictureButtonClick.bind(this),
              label: 'Click 1'
            }
          });

          for (let columndef of data.schaeden_list.columndef) {

            if (columndef.field == 'FSZKATEG') {
              columndef.rowGroup = true;
              columndef.hide = true;
              columndef.valueFormatter = this.gridSchadenskategorieFormatter.bind(this);
            }

            if (columndef.field == 'FSZBEREI') {
              columndef.headerName = "";
              columndef.minWidth = 60;
              columndef.maxWidth = 60;

              columndef.valueFormatter = (params) => {

                return params.data.FSZBEREI + " " + params.data.FSZPOS;
              }
            }

            if (columndef.field == 'FSZBEM') {

              columndef.minWidth = 135;
            }



            if (columndef.field == 'FSZART') {

              columndef.minWidth = 125;


            }



            if (columndef.field == 'FSZAENDA') {

              columndef.minWidth = 115;
              columndef.maxWidth = 115;

            }


            if (columndef.field == 'FSZART') {
              columndef.valueFormatter = (params) => {

                return this.schaeden_schadensarten_bez_object[params.data.FSZART.trim()];
              }

            }


            if (columndef.field == 'SCHBEZEI') {
              columndef.minWidth = 240;
              columndef.tooltip = (params) => params.value;
              columndef.cellClass = "cis-primary-color";
            }


            if (columndef.field == 'FSZPOS') {
              columndef.hide = true;
              columndef.maxWidth = 75;
            }

            if (columndef.field == 'FSZBEM') {
              columndef.minWidth = 130;
              columndef.tooltip = (params) => this.translate.instant("SCHADEN_BEMERKUNG") + ": " + params.value;
            }

            if (columndef.type == 'euDateColumn') {
              columndef.valueFormatter = euCellRenderer;
            }

            this.damages_columnDefs = data.schaeden_list.columndef;
          }

        }

        this.damagesGrid.api.setRowData(data.schaeden_list.rowdata);
        this.damagesGrid.api.setHeaderHeight(23);

        setTimeout(() => {
          this.damagesGrid.api.sizeColumnsToFit();
        }, 200);

        this.countDamagePics = 0;

        for (let rowdata of data.schaeden_list.rowdata) {
          if (rowdata.FOTO_URL != null) {
            this.countDamagePics++;
          }
        }

      }
    })
  }




  get_Dienstleistungen() {


    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('FahrzeugauskunftView', 'getTabDienstleistungen', params).subscribe((data) => {

      if (data != null) {

        if (this.services_columnDefs == null) {

          data.columndef.push({
            field: "DL_STATUS",
            filter: "agTextColumnFilter",
            headerName: this.translate.instant("SERVICE_STATUS"),
            cellClass: (params) => {


              if (params.value == '0001-01-01') {
                return 'cis-primary-color';
              } else {
                return 'cis_status_erledigt';
              }


            }, valueFormatter: (params) => {

              if (params.value == '0001-01-01') {
                return this.translate.instant("OFFEN");
              } else if (params.value !== undefined) {
                return this.translate.instant("ERLEDIGT");
              }
            }
          });

          for (let columndef of data.columndef) {

            if (columndef.field == 'DLFBEPKT') {
              columndef.rowGroup = true;
              columndef.hide = true;
              columndef.valueFormatter = gridBetriebspunktFormatter;
            }


            if (columndef.field == 'DLFOPIO') {
              columndef.maxWidth = 130;
            }

            if (columndef.field == 'DILBEZ25') {
              columndef.minWidth = 250;
              columndef.tooltip = (params) => params.value;
              columndef.cellClass = "cis-primary-color";
            }

            if (columndef.type == 'euDateColumn') {
              columndef.valueFormatter = euCellRenderer;
            }
          }

          this.services_columnDefs = data.columndef;
        }


        this.servicesGrid.api.setRowData(data.rowdata);
        this.servicesGrid.api.setHeaderHeight(23);




        console.log("SERVICES JSON");
        console.log(data);

        setTimeout(() => {
          this.servicesGrid.api.sizeColumnsToFit();
        }, 200);


      }
    })
  }



  get_Sperren() {


    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('FahrzeugauskunftView', 'getTabSperren', params).subscribe((data) => {

      if (data != null) {

        this.sperrenGrid.api.setRowData(data.rowdata);
        this.sperrenGrid.api.setHeaderHeight(23);


        setTimeout(() => {
          this.sperrenGrid.api.sizeColumnsToFit();
        }, 200);


      }
    })
  }





  getAllgemeinInfo() {

    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZDFGNR', this.currentFahrzeug.FZDFGNR);

    this.dataService.call('FahrzeugauskunftView', 'getAllgemeinInfo', params).subscribe((data) => {

      if (data != null) {

        // console.log(JSON.stringify(data));

        this.general_fahrzeug_info = data;

      }
    })
  }

  getTabZusatzbilder() {
    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZDFGNR', this.currentFahrzeug.FZDFGNR);


    this.dataService.call('FahrzeugauskunftView', 'getTabZusatzbilder', params).subscribe((data) => {

      if (data != null) {

        if (this.pictures_columnDefs == null) {
          data.pictures_list.columndef.push({
            maxWidth: 75,
            field: "FOTO",
            headerName: "",
            cellRenderer: 'downloadPictureButtonRenderer',
            cellRendererParams: {
              onClick: this.onAdditonalPictureButtonClick.bind(this),
              label: 'Click 1'
            }

          });

          for (let columndef of data.pictures_list.columndef) {
            if (columndef.field == 'HAPSAART') {
              columndef.cellClass = "cis-primary-color";
            }

            if (columndef.field == 'PARTEXT') {
              columndef.minWidth = 200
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



        console.log(JSON.stringify(data));

      }
    })
  }





  get_Document_base64String(fahrgestellnummer, fileName) {


    if (this.haupttabelle_selectedRow == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('fahrgestellnummer', fahrgestellnummer);
    params = params.append('filename', fileName);

    this.dataService.call('FahrzeugauskunftView', 'getDocument_base64String', params).subscribe((data) => {

      if (data != null) {
        console.log(data.filename);

        this.downloadDocument(data.document_base64, data.filename.trim());

      }
    })
  }









  gridDocumentNameFormatter(params) {
    return this.translate.instant("SCHADENSPROTOKOLL");
  }


  onDamagePictureButtonClick(e) {

    this.schadenfoto_modal.pictureUrl = e.rowData.FOTO_URL;
    this.schadenfoto_modal.fileName = e.rowData.FOTO_fileName;
    this.schadenfoto_modal.FSZBEREI = e.rowData.FSZBEREI;
    this.schadenfoto_modal.FSZPOS = e.rowData.FSZPOS;
    this.schadenfoto_modal.SCHBEZEI = e.rowData.SCHBEZEI;
    this.schadenfoto_modal.init = true;

    this.zusatzbild_modal = { 'pictureUrl': null, 'fileName': '', 'HAPHAENR': null, 'HAPSAART': '', 'PARTEXT': '', 'init': null };
  }

  onAdditonalPictureButtonClick(e) {
    this.zusatzbild_modal.pictureUrl = e.rowData.FOTO_URL;
    this.zusatzbild_modal.fileName = e.rowData.FOTO_fileName;
    this.zusatzbild_modal.HAPHAENR = e.rowData.HAPHAENR;
    this.zusatzbild_modal.HAPSAART = e.rowData.HAPSAART;
    this.zusatzbild_modal.PARTEXT = e.rowData.PARTEXT;
    this.zusatzbild_modal.init = true;

    this.schadenfoto_modal = { 'pictureUrl': null, 'fileName': '', 'FSZBEREI': '', 'FSZPOS': '', 'SCHBEZEI': '', 'init': null };
  }

  onDocumentDownloadButtonClick(e) {

    this.get_Document_base64String(this.currentFahrzeug.FZDFGNR, e.rowData.FSPPROT);

  }

  downloadSchadensfoto(schadenfoto_modal) {

    const blobData = this.convertBase64ToBlobData(schadenfoto_modal.pictureUrl, 'image/jpeg');


    if (window.navigator && window.navigator.msSaveOrOpenBlob) { //IE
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


    if (window.navigator && window.navigator.msSaveOrOpenBlob) { //IE
      window.navigator.msSaveOrOpenBlob(blobData, this.currentFahrzeug.FZDFGNR.trim() + ".ZIP");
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

    const blobData = this.convertBase64ToBlobData(zusatzbild_modal.pictureUrl, 'image/jpeg');


    if (window.navigator && window.navigator.msSaveOrOpenBlob) { //IE
      window.navigator.msSaveOrOpenBlob(blobData, this.currentFahrzeug.FZDFGNR.trim() + "_" + zusatzbild_modal.fileName);
    } else { // chrome
      const blob = new Blob([blobData], { type: "image/jpeg" });
      const url = window.URL.createObjectURL(blob);
      // window.open(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = this.currentFahrzeug.FZDFGNR.trim() + "_" + zusatzbild_modal.fileName;
      link.click();
    }
  }






  downloadDocument(dataUrl, fileName) {

    const blobData = this.convertBase64ToBlobData(dataUrl, 'application/pdf');


    if (window.navigator && window.navigator.msSaveOrOpenBlob) { //IE
      window.navigator.msSaveOrOpenBlob(blobData, fileName);
    } else { // chrome
      const blob = new Blob([blobData], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      // window.open(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
    }
  }



  cellRendererStatus_deprecated(params) {

    if (params.value === undefined) {
      return params.value;
    }

    var html_content;
    if (params.value == this.translate.instant('GELIEFERT')) {
      html_content = '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("GELIEFERT").toUpperCase() + "</span> ";

    } else if (params.value === 'TRANSPORT') {
      html_content = '<span class="badge bg-transport badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("TRANSPORT").toUpperCase() + "</span> ";

    } else if (params.value === 'EINGANG') {
      html_content = '<span class="badge bg-eingang badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("EINGANG").toUpperCase() + "</span> ";

    } else if (params.value === 'AVIS') {
      html_content = '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("AVIS").toUpperCase() + "</span> ";

    } else {
      html_content = '<span class="badge bg-keinavis badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("KEIN_AVIS").toUpperCase() + "</span> ";
    }
    return html_content;
  };


  cellRendererStatus(params) {

    if (params.value === undefined) {
      return params.value;
    }

    var html_content;
    if (params.value == this.translate.instant('GELIEFERT')) {
      html_content = '<span class="badge bg-anlieferung badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("GELIEFERT").toUpperCase() + "</span> ";

    } else if (params.value === 'TRANSPORT') {
      html_content = '<span class="badge bg-transport badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("TRANSPORT").toUpperCase() + "</span> ";

    } else if (params.value === 'IN_TOUR') {
      html_content = '<span class="badge bg-intour badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("IN_TOUR").toUpperCase() + "</span> ";
    }
    else if (params.value === 'DISPOBEREIT') {
      html_content = '<span class="badge bg-dispobereit badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("DISPOBEREIT").toUpperCase() + "</span> ";
    }
    else if (params.value == this.translate.instant('STATUS_LAGERABRUF')) {
      html_content = '<span class="badge bg-lagerabruf badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("STATUS_LAGERABRUF").toUpperCase() + "</span> ";
    }
    else if (params.value === 'EINGANG') {
      html_content = '<span class="badge bg-eingang badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("EINGANG").toUpperCase() + "</span> ";

    } else if (params.value === 'AVIS') {
      html_content = '<span class="badge bg-avisierung badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("AVIS").toUpperCase() + "</span> ";

    }
    else {
      html_content = '<span class="badge bg-keinavis badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("KEIN_AVIS").toUpperCase() + "</span> ";
    }
    return html_content;
  };



  cellRendererFahrgestellnummer(params) {

    if (params.data === undefined) {
      return params.value;
    }

    var html_content;
    if (params.data.FZDKADAT != '0001-01-01') {
      html_content = '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("GELIEFERT").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";

    } else if (params.data.FZDTPDAT != '0001-01-01') {
      html_content = '<span class="badge bg-transport badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("TRANSPORT").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
    } else if (params.data.FZDEIDAT != '0001-01-01') {
      html_content = '<span class="badge bg-eingang badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("EINGANG").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
    } else if (params.data.FZDBEDAT != '0001-01-01') {
      html_content = '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("AVIS").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
    } else {
      html_content = '<span class="badge bg-keinavis badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("KEIN_AVIS").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
    }

    return html_content;
  };



  convertBase64ToBlobData(base64Data: string, contentType, sliceSize = 512) {


    var i = base64Data.indexOf(',') + 1;
    var prefix = base64Data.substring(0, i);
    var dataUrl = base64Data.substring(i);

    const byteCharacters = atob(dataUrl);
    const byteArrays = [];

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
    if (columnsDef.length > 0) {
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

    if (params.value == '1') {
      return this.translate.instant("VORSCHADEN").toUpperCase();
    }


    if (params.value == '2') {
      return this.translate.instant("PLATZ").toUpperCase();
    }

    if (params.value == '3') {
      return this.translate.instant("AUSGANG").toUpperCase();
    }
  }




  addFilterChangeEvent() {

    setTimeout(() => {


      this.haupttabelleGrid.api.eventService.addEventListener('filterChanged', (e) => {

        let sql_where_filter = "";
        let filterText = "";

        var filters = this.haupttabelleGrid.api.getFilterModel();

        if (this.ignore_filter_sql || JSON.stringify(filters) == JSON.stringify(this.filter_save) || this.refresh_button_disable == true) {
          this.ignore_filter_sql = false;
          return;
        }


        this.filter_save = this.haupttabelleGrid.api.getFilterModel();


        console.log(filters);

        Object.keys(filters).forEach(key => {


          key = key.split("_")[0];

          let filter = filters[key];

          filterText = filter["filter"];


          if (filter["filterType"] == "text") {

            filterText = filter["filter"].replace(/'/g, "&quote").replace("DELETE", "").replace("UPDATE", "").replace("INSERT", "").replace("FROM", "").replace("DROP", "").replace("FROM", "").replace("ALTER", "").replace(",", "   ").replace("/", "   ");

            switch (filter["type"]) {
              case 'contains': {

                let fzgfgnr_array;

                if (key == 'FZDFGNR') {
                  filterText = filterText.replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replace(/ /g, ";");

                  fzgfgnr_array = filterText.split(";");
                  if (fzgfgnr_array.length == 1) {
                    if (filterText.length == 17) {
                      sql_where_filter += " AND " + "UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
                    } else {
                      sql_where_filter += " AND " + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "%' ";
                    }
                  } else {

                    sql_where_filter += " AND (  UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";


                    for (var i = 1; i < fzgfgnr_array.length; i++) {
                      sql_where_filter += " OR UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17) + "' ";
                    }

                    sql_where_filter += ") ";
                  }

                } else {

                  if (filterText.length == 17) {
                    sql_where_filter += " AND " + "UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
                  } else {
                    sql_where_filter += " AND " + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "%' ";
                  }
                }
                break;
              }
              case 'notContains': {
                let fzgfgnr_array;

                if (key == 'FZDFGNR') {
                  filterText = filterText.replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replace(/ /g, ";");

                  fzgfgnr_array = filterText.split(";");

                  if (fzgfgnr_array.length == 1) {
                    sql_where_filter += " AND " + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "%' ";
                  } else {

                    sql_where_filter += " AND (" + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "%' ";


                    for (var i = 1; i < fzgfgnr_array.length; i++) {
                      sql_where_filter += " OR " + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17) + "%' ";
                    }

                    sql_where_filter += ") ";
                  }
                } else {
                  sql_where_filter += " AND " + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "%' ";
                }

                break;
              }
              case 'equals': {

                let fzgfgnr_array;

                if (key == 'FZDFGNR') {
                  filterText = filter["filter"].replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replaceAll(' ', ";");

                  fzgfgnr_array = filterText.split(";");

                  if (fzgfgnr_array.length == 1) {
                    sql_where_filter += " AND  UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";
                  } else {

                    sql_where_filter += " AND (  UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";


                    for (var i = 1; i < fzgfgnr_array.length; i++) {
                      sql_where_filter += " OR UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17) + "' ";
                    }

                    sql_where_filter += ") ";
                  }
                } else {
                  sql_where_filter += " AND " + "UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
                }

                break;
              }
              case 'notEqual': {

                let fzgfgnr_array;

                if (key == 'FZDFGNR') {
                  filterText = filter["filter"].replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replaceAll(' ', ";");

                  fzgfgnr_array = filterText.split(";");

                  if (fzgfgnr_array.length == 1) {
                    sql_where_filter += " AND  UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";
                  } else {

                    sql_where_filter += " AND (  UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";


                    for (var i = 1; i < fzgfgnr_array.length; i++) {
                      sql_where_filter += " OR UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17) + "' ";
                    }

                    sql_where_filter += ") ";
                  }
                } else {
                  sql_where_filter += " AND " + "UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
                }
                break;
              }
              case 'startsWith':
                {
                  sql_where_filter += " AND " + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
                  break;
                }
              case 'endsWith':
                {
                  sql_where_filter += " AND " + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
                }
              default: {
                console.log("XXXX");
              }
            }
          }
          if (filter["filterType"] == "number") {
            switch (filter["type"]) {
              case 'equals': {
                sql_where_filter += " AND " + key + " = " + filterText + " ";
                break;
              }
              case 'notEquals': {
                sql_where_filter += " AND " + key + " <> " + filterText + " ";
                break;
              }
              case 'lessThan': {
                sql_where_filter += " AND " + key + " < " + filterText + " ";
                break;
              }

              case 'lessThanOrEqual': {
                sql_where_filter += " AND " + key + " <= " + filterText + " ";
                break;
              }

              case 'greaterThan': {
                sql_where_filter += " AND " + key + " > " + filterText + " ";
                break;
              }

              case 'greaterThanOrEqual': {
                sql_where_filter += " AND " + key + " >= " + filterText + " ";
                break;
              }
              case 'inRange': {
                sql_where_filter += " AND (" + key + " >= " + filterText + " AND " + key + " <= " + filter["filterTo"] + ") ";
                break;
              }

              default: {
                console.log("XXXX");
              }

            }

          }

          if (filter["filterType"] == "date") {
            switch (filter["type"]) {
              case 'equals': {
                sql_where_filter += " AND " + key + " = '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
                break;
              }
              case 'notEquals': {
                sql_where_filter += " AND " + key + " <> '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
                break;
              }
              case 'lessThan': {
                sql_where_filter += " AND " + key + " < '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
                break;
              }

              case 'greaterThan': {
                sql_where_filter += " AND " + key + " > '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
                break;
              }
              case 'inRange': {



                sql_where_filter += " AND (" + key + " >= '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' AND " + key + " <= '" + moment(filter["dateTo"]).format('DD.MM.YYYY') + "') ";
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
        this.ignore_filter_sql = true;
        this.refreshHaupttabelle();

        return;
      }, 1000);

    });




  }





}

function gridBetriebspunktFormatter(params) {

  try {

    let node = params.node.allLeafChildren[0];

    return params.value + "(" + node.data.BPKBEZ35 + ")";

  } catch (e) {
  }

  return params.value + " (BETRIEBSPUNKT_BEZEICHNUNG)";
}





function euCellRenderer(params) {


  if (params.value !== undefined) {

    if (params.value == '0001-01-01') {
      return "-";
    }
    return moment(params.value).format('DD.MM.YYYY');
  }
}

function euDateFormatter(params) {
  return params.value.substring(8, 10) + "." + params.value.substring(5, 7) + "." + params.value.substring(0, 4);
}







