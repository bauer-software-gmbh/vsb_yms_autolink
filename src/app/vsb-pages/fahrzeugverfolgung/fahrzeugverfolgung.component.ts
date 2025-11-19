import { RowNode } from 'ag-grid-community';

import { AlertService } from './../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import {formatDate, registerLocaleData} from '@angular/common';
import localeDe from '@angular/common/locales/de';

declare var $;
declare var moment;

@Component({
  selector: 'app-fahrzeugverfolgung',
  templateUrl: './fahrzeugverfolgung.component.html',
})



export class FahrzeugverfolgungComponent implements OnInit {


@ViewChild('haupttabelleGrid') haupttabelleGrid;
@ViewChild('sperrenGrid') sperrenGrid;
@ViewChild('servicesGrid') servicesGrid;
@ViewChild('servicepaketeGrid') servicepaketeGrid;
@ViewChild('lagerGrid') lagerGrid;



@HostListener('window:resize', ['$event'])
onResize(event) {

  this.haupttabelleGrid.api.sizeColumnsToFit();


  if (this.status_list.length > 0)
  {
  setTimeout(() => {
      $('.scroller').each(function(){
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
  hauptTabs_berechtigung : any;
  hauptTabs_speichern_berechtigung : any;
  hauptTabs_bearbeiten_berechtigung;
  readonly hauptTabs_ServicesPaket = 0;
  haupttabelle_selectedRow  = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  referenznummer_tabheader = "";
  haupttabelle_anzahl_auftraege = "-";
  haupttabelle_columnDefs;
  haupttabelle_rowData:any[];
  haupttabelle_rowSelection;
  selectedTab = null;
  servicepakete_selectedRow :any;
  servicepakete_gridApi;
  servicepakete_gridColumnApi;
  servicepakete_columnDefs;
  servicepakete_rowData:any[];
  services_rowClassRules;
  servicepakete_rowClassRules;
  servicepakete_rowSelection;

  services_selectedRow :any;
  services_gridApi;
  services_gridColumnApi;
  services_columnDefs;
  services_rowData:any[];
  services_rowSelection;
  services_autoGroupColumnDef;
  services_groupDefaultExpanded = -1;
  lager_contextMenuItems;
  lager_rowClassRules;
  lager_selectedRow :any;
  lager_gridApi;
  lager_gridColumnApi;
  lager_columnDefs;
  lager_rowData:any[];
  lager_rowSelection;
  lager_localeText :any;
  lager_autoGroupColumnDef;
  lager_groupDefaultExpanded = -1;

  sperren_selectedRow :any;
  sperren_gridApi;
  sperren_gridColumnApi;
  sperren_columnDefs;
  sperren_rowData:any[];
  sperren_rowSelection;
  sperren_rowClassRules;
  tabelle_localeText : any;
  services_localeText : any;
  servicepakete_localeText : any;
  sperren_localeText : any;
  selectedServices = [];
  lieferadressen : any;
  lieferadresse_beschreibung = "-";
  serviceList : any;
  servicePaketList : any;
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
  currentFahrzeug : any;
  haendler_adressen : any;
  termin_zeiten : any;
  status_list = [];
  excelStyles;
  indexLieferadresse = null;
  indexHaendler = null;
  selectedTermindatum : "";
  selectedTerminzeit : "0000";
  inputKaeufer = "";
  inputVerkaeufer = "";
  ServiceAnlegenisClicked = false;
  PaketAnlegenisClicked = false;
  sideBar;
  current_index = 1;
  anzahl_fahrzeuge;
  refresh_button_disable = true;
  rerender = false;
  general_fahrzeug_info: any;



  constructor(private translate : TranslateService,private _script: ScriptLoaderService,public globalService : GlobalService, private dataService : DataService, private alertService : AlertService,
    private spinnerService: NgxLoadingSpinnerService ) {
    this.haupttabelle_rowSelection = "multiple";
    this.rowGroupPanelShow = "always";



    registerLocaleData(localeDe, 'de');

    this.sideBar = {
      toolPanels: [

          {
              id: 'filters',
              labelDefault: this.translate.instant("ERWEITERTER_FILTER"),
              labelKey: 'filters',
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
        color: '#2a3a4c',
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
      cellStyle : {
       'font-weight': '700'
     }
    },
     {
      headerName: this.translate.instant('SPERRE'),
      field: 'HOLBEZ50',
      width: 300,
      cellStyle : {
       'font-weight': '700'
     }
    },
     {
      headerName: this.translate.instant('SPERRDATUM'),
      field: 'FZHSPDAT',
      valueFormatter: euCellRenderer,
      cellStyle : {
       'font-weight': '700'
     }
    },
     {
      headerName: this.translate.instant('FREIGABEDATUM'),
      field: 'FZHFRDAT',
      valueFormatter: euCellRenderer,
      cellStyle : {
       'font-weight': '700'
     }
    }
    ];


    this.services_localeText = {
      noRowsToShow: this.translate.instant('KEINE_DL_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.lager_localeText = {
      noRowsToShow: this.translate.instant('KEINE_LAGER_DL_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.servicepakete_localeText = {
      noRowsToShow: this.translate.instant('KEINE_DL_PAKETE_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.sperren_localeText = {
      noRowsToShow: this.translate.instant('KEINE_SPERREN_FUER_FAHRZEUG_GEFUNDEN'),
    };


    this.sperren_rowClassRules = {
      "sperre-aufgehoben": function(params)
      {
        if (params.node.data.FZHFRDAT != '0001-01-01' )
          return true;

      },
      "sperre-aktiv": function(params)
      {
        if (params.node.data.FZHFRDAT == '0001-01-01' )
          return true;
      }}


  this.services_rowClassRules = {
    "cis-primary-background-white-color": function(params)
    {
       if(params.data == null)
       {
        return true;
       }
      }
  }


  this.lager_rowClassRules = {
    "cis-primary-background-white-color": function(params)
    {
       if(params.data == null)
       {
        return true;
       }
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
      sortable : true,
      floatingFilter : false,
     enableRowGroup: true,
      suppressMenu: false
       };

    this.haupttabelle_columnTypes = {

      euDateColumn: {
            valueFormatter: euCellRenderer,
            filterParams:{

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


                  var cellDate = new Date(year,month,day);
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

    this.getRowNodeId = function(data) {
      return data.FZDREFNR;
    };


    this.haupttabelle_contextMenuItems = (params) =>
    {
      return [];
   };

  }


  nextFahrzeug_rechts()
  {
    this.current_index++;

    if (this.current_index >= this.selectedFahrzeuge.length)
    {
      this.current_index = this.selectedFahrzeuge.length;
    }
   this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];


   this.tabClicked(this.selectedTab);
   this.get_Status();
  }


  nextFahrzeug_links()
  {
    this.current_index--;

    if (this.current_index <= 1)
    {
      this.current_index = 1;
    }

   this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

   this.tabClicked(this.selectedTab);
   this.get_Status();

  }


  ngOnInit() {

//    this._script.load('./assets/js/scripts/form-plugins.js');
    let PROGRAMM_Auftragverwaltung = 43;
    this.getProgsBerechtigungForUser(PROGRAMM_Auftragverwaltung)
  }

  ngAfterViewInit(): void {
//this.extraLogik();

setTimeout(()=> {
  this.set_HauptTabelle();
  }, 300);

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





  tabClicked(tabid) {

    this.selectedTab = tabid;

    switch (this.selectedTab)
    {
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
      } /*case 4:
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
  */


    }
  }





  getAllgemeinInfo() {

    if (this.haupttabelle_selectedRow == null)
   {
     return;
   }

     let params = new HttpParams();
      params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
      params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
      params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
      params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
      params = params.append('FZDFGNR', this.currentFahrzeug.FZDFGNR);

     this.dataService.call('FahrzeugauskunftView', 'getAllgemeinInfo', params).subscribe((data) => {

       if (data != null)
       {

        console.log(JSON.stringify(data));
        this.general_fahrzeug_info = data;

       }
     })
   }




    get_Dienstleistungen() {


      if (this.haupttabelle_selectedRow == null)
     {
       return;
     }

       let params = new HttpParams();
        params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
        params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
        params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

       this.dataService.call('FahrzeugauskunftView', 'getTabDienstleistungen', params).subscribe((data) => {

         if (data != null)
         {

          if (this.services_columnDefs == null)
          {

              data.columndef.push({
                field: "DL_STATUS",
                filter: "agTextColumnFilter",
                headerName: this.translate.instant("SERVICE_STATUS"),
                cellClass: (params) => {


                if (params.value == '0001-01-01')
                {
                  return 'cis-primary-color';
                }  else {
                  return 'cis_status_erledigt';
                }


              }, valueFormatter:  (params) => {

               if (params.value == '0001-01-01')
               {
                return this.translate.instant("OFFEN");
               } else if (params.value !== undefined) {
                return this.translate.instant("ERLEDIGT");
               }
              }
              });

            for (let columndef of data.columndef)
            {

              if (columndef.field == 'DLFBEPKT')
              {
                columndef.rowGroup = true;
               columndef.hide = true;
               columndef.valueFormatter = gridBetriebspunktFormatter;
              }


              if (columndef.field == 'DLFOPIO')
              {
                columndef.maxWidth = 130;
              }

              if (columndef.field == 'DILBEZ25')
              {
                columndef.minWidth = 250;
                columndef.tooltip = (params) =>  params.value;
                columndef.cellClass =  "cis-primary-color";
              }

              if (columndef.type == 'euDateColumn')
              {
                columndef.valueFormatter = euCellRenderer;
              }
            }

            this.services_columnDefs = data.columndef;
          }


           this.servicesGrid.api.setRowData(data.rowdata);
           this.servicesGrid.api.setHeaderHeight(23);
           //this.servicesGrid.setDomLayout("autoHeight");



           console.log("SERVICES JSON");
           console.log(data);

           setTimeout(() => {
            this.servicesGrid.api.sizeColumnsToFit();
        }, 200);


         }
       })
     }



     get_Lager_Dienstleistungen() {


      if (this.haupttabelle_selectedRow == null)
     {
       return;
     }

       let params = new HttpParams();
        params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
        params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
        params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

       this.dataService.call('FahrzeugauskunftView', 'getTabLagerdienstleistungen', params).subscribe((data) => {

         if (data != null)
         {

          if (this.lager_columnDefs == null)
          {


          if (this.lager_columnDefs == null)
          {

            for (let columndef of data.columndef)
            {

              if (columndef.field == 'LADBEPKT')
              {
                columndef.rowGroup = true;
                columndef.hide = true;
                columndef.valueFormatter = gridBetriebspunktFormatter;
              }

              if (columndef.field == 'DILBEZ25')
              {
                columndef.minWidth = 250;
                columndef.tooltip = (params) =>  params.value;
                columndef.cellClass =  "cis-primary-color";
              }

              if (columndef.type == 'euDateColumn')
              {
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




 get_Sperren() {


  if (this.haupttabelle_selectedRow == null)
 {
   return;
 }

   let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

   this.dataService.call('FahrzeugauskunftView', 'getTabSperren', params).subscribe((data) => {

     if (data != null)
     {

       this.sperrenGrid.api.setRowData(data.rowdata);
       this.sperrenGrid.api.setHeaderHeight(23);


       setTimeout(() => {
        this.sperrenGrid.api.sizeColumnsToFit();
    }, 200);


     }
   })
 }






  set_HauptTabelle() {

    this.refresh_button_disable = true;


    if (this.haupttabelleGrid.api !== undefined)
    {
    var filters = this.haupttabelleGrid.api.getFilterModel();
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    }


    let params = new HttpParams();
    this.dataService.call('FahrzeugverfolgungView', 'getHauptTabelle', params).subscribe((data) => {

      this.refresh_button_disable = false;

      console.log("columndefs");
      console.log(data.columndef);
      console.log(data.rowdata);

      if (data != null)
      {

        this.haupttabelle_columnDefs = data.columndef;

        for (let columndef of this.haupttabelle_columnDefs)
        {

          if (columndef.field == 'VERFOLGUNG_STATUS')
          {
            columndef.headerName = this.translate.instant("STATUS");
         /*   columndef.valueGetter = params => {
          return this.translate.instant(params.data.VERFOLGUNG_STATUS);
          }  */

            columndef.cellRenderer = 'agGroupCellRenderer',
            columndef.cellRendererParams = {
            innerRenderer: this.cellRendererStatus.bind(this)
         }
            columndef.minWidth = 105;
            columndef.maxWidth = 130;
          }


          if (columndef.field == 'FZDFGNR')
          {

            if ((this.haupttabelle_columnDefs.filter(x => x.field == 'VERFOLGUNG_STATUS')).length <= 0)
            {
              columndef.cellRenderer = this.cellRendererFahrgestellnummer.bind(this);
              columndef.minWidth = 285;

            } else {
            columndef.minWidth = 160;
            }

        //  //  columndef.cellClass =  "cis_fahrgestellnummer";
            columndef.sortable = true,
            columndef.filterParams = {
              filterOptions: ['contains', 'notContains'],
              textCustomComparator: function (filter, value, filterText) {
                var filterTextLowerCase = filterText.toLowerCase().replace(/\s\s+/g, ' ').replace(/,/g, ';').replace(/ /g, ";");

                var valueLowerCase = value.toString().toLowerCase().trim();


                switch (filter) {
                  case 'contains':

                    const filterValuesToInclude = filterTextLowerCase.split(";")

                    if (filterValuesToInclude.length <= 1)
                    {
                    return checkContains(valueLowerCase, filterTextLowerCase);
                    } else {
                      return filterValuesToInclude.includes(valueLowerCase);
                    }
                    case 'notContains':
                    const filterValuesToExclude = filterTextLowerCase.split(";")

                    if (filterValuesToExclude.length <= 1)
                    {
                    return checkContains(valueLowerCase, filterTextLowerCase);
                    } else {
                      return !filterValuesToExclude.includes(valueLowerCase);
                    }


                  case 'equals':
                    return valueLowerCase === valueLowerCase;
                  case 'notEqual':
                    return valueLowerCase != valueLowerCase;
                  case 'startsWith':
                    return valueLowerCase.indexOf(valueLowerCase) === 0;
                  case 'endsWith':
                    var index = valueLowerCase.lastIndexOf(valueLowerCase);
                    return index >= 0 && index === (valueLowerCase.length - valueLowerCase.length);
                  default:
                    // should never happen
                    console.warn('invalid filter type ' + filter);
                    return false;
                }
              }
            }
          }

          if (columndef.field.includes("FIRMA"))
          {
            columndef.minWidth = 90;
          }

          if (columndef.field.includes("HERST"))
          {
            columndef.maxWidth = 90;
          }

          if (columndef.field.includes("REFNR"))
          {
            columndef.maxWidth = 120;
          }

          if (columndef.field.includes("LIEPL"))
          {
            columndef.maxWidth = 80;
          }
        }

   for (let rowdata of data.rowdata)
    {
      if (rowdata.hasOwnProperty("VERFOLGUNG_STATUS"))
      {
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

       this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();

      }

    })
  }


  toggleFloatingFilter()
  {
    this.haupttabelleGrid.api.setFilterModel(null);


    this.haupttabelle_defaultColDef.floatingFilter =  !this.haupttabelle_defaultColDef.floatingFilter;

    this.haupttabelle_columnDefs.forEach((colDef, index) => {
    colDef.floatingFilter = !colDef.floatingFilter;
  });


  setTimeout(() => {
    this.haupttabelleGrid.api.setColumnDefs( this.haupttabelle_columnDefs);
    this.haupttabelleGrid.api.refreshHeader();
  }, 10);
  }



  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null)
      {
        this.hauptTabs_berechtigung = data[4];
        this.hauptTabs_bearbeiten_berechtigung = data[21];

 //       console.log("Berechtigung" + this.hauptTabs_bearbeiten_berechtigung);

       // this.selectedTab = parseInt(this.hauptTabs_berechtigung.indexOf("1"));
       $('[href="#tab-1"]').tab('show');
      }
    })
  }


  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function(column) {
      allColumnIds.push(column.colId);
    });
   gridColumnApi.autoSizeColumns(allColumnIds);
  }



  haupttabelle_onSelectionChanged() {
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length == 0)
    {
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
      FZGFARBZ : selectedRow.FZGFARBZ,
      FZGTYPKL_BESC: selectedRow.FZGTYPKL_BESC,
      FZGNEUKZ_BESC : selectedRow.FZGNEUKZ_BESC,
      FZGMJAHR : selectedRow.FZGMJAHR,
      FZDKADAT : selectedRow.FZDKADAT,
      FZDKAZEI : selectedRow.FZDKAZEI,
      FZDEIZEI : selectedRow.FZDEIZEI,
      FZDBEZEI : selectedRow.FZDBEZEI,
      FZDTPZEI : selectedRow.FZDTPZEI,
      FZDEIDAT : selectedRow.FZDEIDAT,
      FZDTPDAT : selectedRow.FZDTPDAT,
      FZDBEDAT : selectedRow.FZDBEDAT,
      FZDLIELA : selectedRow.FZDLIELA,
      FZDLIEOR : selectedRow.FZDLIEOR,
      FZDLIEST : selectedRow.FZDLIEST,
      FZDLIEPL : selectedRow.FZDLIEPL,
      FZDLIEN1 : selectedRow.FZDLIEN1,
      FZDTEDAT : selectedRow.FZDTEDAT,
      FZGTYPBE : selectedRow.FZGTYPBE

     };

  this.selectedFahrzeuge.push(obj);

     this.haupttabelle_selectedRow = selectedRow;


     if (this.selectedTab == null)
     {
       this.selectedTab = 0;
     }

   setTimeout(() => {
     $('[href="#tab-' + this.selectedTab + '"]').tab('show');
   }, 100);


  })

  if (this.selectedFahrzeuge.length < this.current_index && this.selectedFahrzeuge.length > 0)
  {
    this.current_index = this.selectedFahrzeuge.length;
  }

  if (this.haupttabelle_selectedRow != null)
  {
    this.selectedFahrzeuge.reverse();

    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab);
    this.get_Status();

  }
  }


  refreshHaupttabelle()
  {

    this.spinnerService.show();

  //  this.haupttabelle_selectedRow = null;


    this.information_kaeufer = "-";
    this.information_verkaeufer = "-";
    this.information_termindatum = "-";
    this.information_eingang = "-";
    this.information_liefername = "-";
    this.information_fahrgestellnummer = "-";

    this.status_list = [];

    //this.haupttabelleGrid.api.deselectAll();

    this.set_HauptTabelle();
  }


getAnzahlFiltered()
{


  if (this.haupttabelle_anzahl_auftraege == "-")
  {
    return null;
  }

  if (this.haupttabelleGrid.api !== undefined)
  {

    let anzahl_filtered = this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length


    if (anzahl_filtered == this.haupttabelle_anzahl_auftraege)
    {
      return null;
    }
   return  this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length;
  }
  return null;
}


  onExcelExport(only_selected) {

    var timeDate = formatDate(new Date(), 'yyyy.MM.dd_hh.mm.ss', 'de');

     console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName: "YMS_" + this.translate.instant("FAHRZEUGVERFOLGUNG") + "_" + timeDate + ".xlsx",
      sheetName: this.translate.instant("FAHRZEUGVERFOLGUNG"),
      onlySelected: only_selected
    }

    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }




  cellRendererStatus(params)
  {

    if (params.value === undefined)
    {
      return params.value;
    }

    var html_content;
    if (params.value == this.translate.instant('GELIEFERT'))
    {
      html_content = '<span class="badge bg-anlieferung badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("GELIEFERT").toUpperCase() + "</span> ";

  } else   if (params.value= 'TRANSPORT')
    {
      html_content = '<span class="badge bg-transport badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("TRANSPORT").toUpperCase()  + "</span> ";

    } else   if (params.value === 'IN_TOUR')
    {
      html_content = '<span class="badge bg-intour badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("IN_TOUR").toUpperCase()  + "</span> ";
    }
    else   if (params.value === 'DISPOBEREIT')
    {
      html_content = '<span class="badge bg-dispobereit badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("DISPOBEREIT").toUpperCase()  + "</span> ";
     }
     else   if (params.value == this.translate.instant('STATUS_LAGERABRUF'))
     {
      html_content = '<span class="badge bg-lagerabruf badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("STATUS_LAGERABRUF").toUpperCase()  + "</span> ";
      }
     else   if (params.value === 'EINGANG')
     {
      html_content = '<span class="badge bg-eingang badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("EINGANG").toUpperCase()  + "</span> ";

     } else  if (params.value === 'AVIS')
      {
        html_content = '<span class="badge bg-avisierung badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("AVIS").toUpperCase() + "</span> ";

      }
      else {
        html_content = '<span class="badge bg-keinavis badge-pill" style="margin-right: 5px; line-height: 1 !important">' + this.translate.instant("KEIN_AVIS").toUpperCase() + "</span> ";
       }
    return html_content;
  };



  cellRendererStatus_deprecated(params)
  {

    if (params.value === undefined)
    {
      return params.value;
    }

    var html_content;
    if (params.value == this.translate.instant('GELIEFERT'))
    {
      html_content = '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("GELIEFERT").toUpperCase() + "</span> ";

  } else   if (params.value === 'TRANSPORT')
    {
      html_content = '<span class="badge bg-transport badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("TRANSPORT").toUpperCase()  + "</span> ";

     } else   if (params.value === 'EINGANG')
     {
      html_content = '<span class="badge bg-eingang badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("EINGANG").toUpperCase()  + "</span> ";

     } else  if (params.value === 'AVIS')
      {
        html_content = '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("AVIS").toUpperCase() + "</span> ";

      } else {
        html_content = '<span class="badge bg-keinavis badge-pill cis-aggrid-badge-cell-status-style">' + this.translate.instant("KEIN_AVIS").toUpperCase() + "</span> ";
       }
    return html_content;
  };

  cellRendererFahrgestellnummer(params)
  {

    if (params.data === undefined)
    {
      return params.value;
    }

    var html_content;
    if (params.data.FZDKADAT != '0001-01-01')
    {
      html_content = '<span class="badge bg-anlieferung badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("GELIEFERT").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";

  } else if (params.data.FZDTPDAT != '0001-01-01')
    {
      html_content = '<span class="badge bg-transport badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("TRANSPORT").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
     } else if (params.data.FZDEIDAT != '0001-01-01')
     {
      html_content = '<span class="badge bg-eingang badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("EINGANG").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
     } else if (params.data.FZDBEDAT != '0001-01-01')
      {
        html_content = '<span class="badge bg-avisierung badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("AVIS").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
      } else {
        html_content = '<span class="badge bg-keinavis badge-pill cis-aggrid-badge-cell-style-1">' + this.translate.instant("KEIN_AVIS").toUpperCase() + '</span> ' + "<span style='position: absolute; left: 92px'>" + params.value + "</span>";
      }

    return html_content;
  };



  onFilterTextBoxChanged()
  {
    var tmpObject = <HTMLInputElement> document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }



get_Status()
{

  let params = new HttpParams();
  params = params.append("FZDMANDA", this.currentFahrzeug.FZDMANDA);
  params = params.append("FZDFIRMA", this.currentFahrzeug.FZDFIRMA);
  params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);


  this.dataService.call('FahrzeugverfolgungView', 'getStatus_List', params).subscribe((data) => {

    if (data != null)
    {

      data.forEach((element => {
      /*
      CisBauf
CisAuf
CISZol
CisLaAb
*/
      if (element.PROGRAM.includes("CisBauf"))
      {
       element.PROGRAM = this.translate.instant("BEAUFTRAGUNGEN");
      } else if (element.PROGRAM.toUpperCase().includes("CISAUF"))
      {
       element.PROGRAM = this.translate.instant("AUFTRAGSVERWALTUNG");
      }
      else if (element.PROGRAM.toUpperCase().includes("CISZOL"))
      {
       element.PROGRAM = this.translate.instant("13.20_FREIGABEN");
      } else if (element.PROGRAM.toUpperCase().includes("CISLAAB"))
      {
       element.PROGRAM = this.translate.instant("LAGERABRUF");
      } else {
        element.PROGRAM = this.translate.instant("UNBEKANNT");
      }

      }));

      this.status_list = data;


      if (this.status_list.length > 0)
      {
      setTimeout(() => {
          $('.scroller').each(function(){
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



  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length > 0) {
      setTimeout(() => {
        gridApi.sizeColumnsToFit();
      }, 12);
}}


}


function checkContains(target, lookingFor) {
  return target && target.indexOf(lookingFor) >= 0;
 }


 function gridBetriebspunktFormatter(params) {

  try {

    let node = params.node.allLeafChildren[0];

   return  params.value + "(" + node.data.BPKBEZ35 + ")";

  } catch (e)
  {
//    alert("hoppla");
  }

  return  params.value +  " (BETRIEBSPUNKT_BEZEICHNUNG)";
}






function  euCellRenderer(params) {

  if (params.value == '0001-01-01')
  {
    return "-";
  }

  if (params.value == undefined)
  {
    return "";
  }

  return moment(params.value).format('DD.MM.YYYY');
}

function euDateFormatter(params)
{

  return   params.value.substring(8,10) + "." + params.value.substring(5,7) + "."  +  params.value.substring(0,4);
}


