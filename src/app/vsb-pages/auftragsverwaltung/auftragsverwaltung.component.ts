import { RowNode } from 'ag-grid-community';
import localeDe from '@angular/common/locales/de';
import { formatDate, registerLocaleData } from '@angular/common';
import { MbscCalendarOptions } from '@mobiscroll/angular';

import { AlertService } from './../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener, SystemJsNgModuleLoader } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';


declare var $;
declare var moment;

@Component({
  selector: 'app-permission',
  templateUrl: './auftragsverwaltung.component.html',
})



export class AuftragsverwaltungComponent implements OnInit {


  @ViewChild('haupttabelleGrid') haupttabelleGrid;
  @ViewChild('sperrenGrid') sperrenGrid;
  @ViewChild('servicesGrid') servicesGrid;
  @ViewChild('servicepaketeGrid') servicepaketeGrid;
  @ViewChild('terminDatePicker') terminDatePicker;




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
  servicesGrid_defaultColDef;
  servicepaketeGrid_defaultColDef;
  sperrenGrid_defaultColDef;
  haupttabelle_columnTypes;
  services_contextMenuItems;
  servicepakete_contextMenuItems;
  sperren_contextMenuItems;
  haupttabelle_contextMenuItems;
  hauptTabs_berechtigung: any;
  hauptTabs_speichern_berechtigung: any;
  readonly hauptTabs_ServicesPaket = 0;
  haupttabelle_selectedRow = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
  referenznummer_tabheader = "";
  fahrgestellnummer_tabheader = "";
  fahrzeugtyp_tabheader = "";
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
  sperren_rowClassRules;
  services_rowClassRules;
  servicepakete_rowClassRules;
  servicepakete_rowSelection;
  services_selectedRow: any;
  services_gridApi;
  services_gridColumnApi;
  services_columnDefs;
  services_rowData: any[];
  services_rowSelection;
  sperren_selectedRow: any;
  sperren_gridApi;
  sperren_gridColumnApi;
  sperren_columnDefs;
  sperren_rowData: any[];
  sperren_rowSelection;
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
  status_list: any;
  indexLieferadresse = null;
  indexKaeuferVerkauefer = null;
  indexHaendler = null;
  selectedTermindatum: "";
  selectedTerminzeit: "0000";
  inputKaeufer = "";
  inputVerkaeufer = "";
  ServiceAnlegenisClicked = false;
  PaketAnlegenisClicked = false;
  modelTermindatum: any;

  refresh_button_disable = false;
  minDate: Date = new Date();
  current_index = 1;

  constructor(private translate: TranslateService, private _script: ScriptLoaderService, public globalService: GlobalService, private dataService: DataService, private alertService: AlertService,
    private spinnerService: NgxLoadingSpinnerService) {
    this.haupttabelle_rowSelection = "multiple";
    this.services_rowSelection = "single";
    this.servicepakete_rowSelection = "single";
    this.rowGroupPanelShow = "always";


    registerLocaleData(localeDe, 'de');

    this.servicesGrid_defaultColDef = {
      suppressMenu: true
    };

    this.servicepaketeGrid_defaultColDef = {
      suppressMenu: true
    };


    this.sperrenGrid_defaultColDef = {
      suppressMenu: true
    };



    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
      enableRowGroup: true,
      floatingFilter: false,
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




    this.services_localeText = {
      noRowsToShow: this.translate.instant('KEINE_DL_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.servicepakete_localeText = {
      noRowsToShow: this.translate.instant('KEINE_DL_PAKETE_FUER_AUSGW_FAHRZEUG_GEFUNDEN'),
    };

    this.sperren_localeText = {
      noRowsToShow: this.translate.instant('KEINE_SPERREN_FUER_FAHRZEUG_GEFUNDEN'),
    };




    this.services_contextMenuItems = (params) => {

      return this.get_Services_ContextMenuItems(params);
    };


    this.servicepakete_contextMenuItems = (params) => {
      return this.get_Servicepakete_ContextMenuItems(params);
    };



    this.haupttabelle_contextMenuItems = (params) => {
      return [];
    };

    this.sperren_contextMenuItems = (params) => {
      return [];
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

    this.services_rowClassRules = {

      "regelprozess-angelegt": function (params) {
        if (params.node.data.STATUS == 'STATUS_REGELPROZESS')
          return true;
      }
    }

    this.servicepakete_rowClassRules = {

      "regelprozess-angelegt": function (params) {

        if (params.node.data.STATUS == 'STATUS_REGELPROZESS')
          return true;
      }
    }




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

    this.services_columnDefs = [
      {
        headerName: this.translate.instant('HINZUGEFÜGT_AM'),
        field: 'ERSTELLDATUM',
        suppressMenu: true,
        width: 180,
        cellStyle: {
          color: '#757575',
          'font-weight': '600'
        }
      },
      {
        headerName: this.translate.instant('SERVICE_CODE'),
        suppressMenu: true,
        field: 'BEAOPTIO',
        width: 120,
        cellStyle: {
          color: '#2a3a4c',
          'font-weight': '700'
        }
      },
      {
        headerName: this.translate.instant('SERVICE_BEZEICHNUNG'),
        field: 'DILBEZ25',
        width: 330,
        cellStyle: {
          color: '#2a3a4c',
          'font-weight': '700'
        }
      },
      {
        headerName: 'Status',
        suppressMenu: true,
        field: 'STATUS',
        valueFormatter: this.statusFormatter.bind(this),

        cellClass: function (params) {



          if (params.value == 'STATUS_BESTAETIGT') {
            return 'cis_status_bestaetigt';
          }

          if (params.value == 'STATUS_BEAUFTRAGT') {
            return 'cis_status_beauftragt';
          }

          if (params.value == 'STATUS_ERLEDIGT') {
            return 'cis_status_erledigt';
          }

          if (params.value == 'STATUS_REGELPROZESS') {
            //        return this.translate.instant("OFFEN");
            return 'cis_status_angelegt';
          }

          if (params.value == 'STATUS_ABGELEHNT') {
            return "cis_status_abgelehnt";
          }

        }
      }
      ,
      {
        headerName: this.translate.instant('ERLEDIGT_AM'),
        suppressMenu: true,
        field: 'DLFERLDA',
        cellStyle: {
          'font-weight': '700'
        },
        cellClass: function (params) {

          if (params.value != '-') {
            return 'cis_status_erledigt';
          }

        }
      }

    ];



    this.servicepakete_columnDefs = [
      {
        headerName: this.translate.instant('HINZUGEFÜGT_AM'),
        field: 'ERSTELLDATUM',
        suppressMenu: true,
        width: 180,
        cellStyle: {
          color: '#757575',
          'font-weight': '600'
        }
      },
      {
        headerName: 'Code',
        suppressMenu: true,
        field: 'BEAOPTIO',
        width: 180,
        cellStyle: {
          color: '#2a3a4c',
          'font-weight': '700'
        }
      },
      {
        headerName: this.translate.instant('SERVICEPAKET'),
        suppressMenu: true,
        field: 'DILBEZ25',
        width: 330,
        cellStyle: {
          color: '#2a3a4c',
          'font-weight': '700'
        }
      },
      {
        headerName: 'Status',
        suppressMenu: true,
        field: 'STATUS',
        valueFormatter: this.statusFormatter.bind(this),
        cellClass: function (params) {


          if (params.value == 'STATUS_BESTAETIGT') {
            return 'cis_status_bestaetigt';
          }

          if (params.value == 'STATUS_BEAUFTRAGT') {
            return 'cis_status_beauftragt';
          }

          if (params.value == 'STATUS_ERLEDIGT') {
            return 'cis_status_erledigt';
          }

          if (params.value == 'STATUS_REGELPROZESS') {
            return 'cis_status_angelegt';
          }

          if (params.value == 'STATUS_ABGELEHNT') {
            return "cis_status_abgelehnt";
          }


        }
      }
    ];
  }


  dateSettings: MbscCalendarOptions = {
    lang: 'de',
    theme: 'mobiscroll',
    display: 'bubble'
  };


  getFahrzeugArray(object) {
    let fahrzeug_array = [];
    fahrzeug_array.push(object);
    return fahrzeug_array;
  }

  ngOnInit() {

    //    this._script.load('./assets/js/scripts/form-plugins.js');
    let PROGRAMM_Auftragverwaltung = 42;
    this.getProgsBerechtigungForUser(PROGRAMM_Auftragverwaltung)
  }

  ngAfterViewInit(): void {

    this.minDate.setHours(((this.calcWorkingDays(new Date(), 0) - new Date().getTime()) / 1000 / 3600));

    setTimeout(() => {
      this.set_HauptTabelle();
    }, 300);

    $('body').on('click', function (e) {
      //did not click a popover toggle or popover
      if ($(e.target).data('toggle') !== 'popover'
        && $(e.target).parents('.popover.in').length === 0) {
        $('[data-toggle="popover"]').popover('hide');
      }
    });

  }


  toggleFloatingFilter() {
    this.haupttabelleGrid.api.setFilterModel(null);


    this.haupttabelle_defaultColDef.floatingFilter = !this.haupttabelle_defaultColDef.floatingFilter;

    this.haupttabelle_columnDefs.forEach((colDef, index) => {
      colDef.floatingFilter = !colDef.floatingFilter;
    });


    setTimeout(() => {
      this.haupttabelleGrid.api.setColumnDefs(this.haupttabelle_columnDefs);
      this.haupttabelleGrid.api.refreshHeader();
    }, 10);
  }


  set_HauptTabelle() {


    if (this.haupttabelleGrid.api !== undefined) {
      var filters = this.haupttabelleGrid.api.getFilterModel();
      var selectedRows = this.haupttabelleGrid.api.getSelectedRows();
    }

    this.refresh_button_disable = true;

    let params = new HttpParams();
    this.dataService.call('AuftragsverwaltungView', 'getHauptTabelle', params).subscribe((data) => {

      this.refresh_button_disable = false;

      if (data != null) {


        for (let columndef of data.columndef) {


          if (columndef.field == 'FZDFGNR') {

            columndef.minWidth = 200;
            // //  columndef.cellClass =  "cis_fahrgestellnummer";
            columndef.filterParams = {
              filterOptions: ['contains', 'notContains'],
              textCustomComparator: function (filter, value, filterText) {
                var filterTextLowerCase = filterText.toLowerCase().replace(/\s\s+/g, ' ').replace(/,/g, ';').replace(/ /g, ";");

                var valueLowerCase = value.toString().toLowerCase().trim();


                switch (filter) {
                  case 'contains':

                    const filterValuesToInclude = filterTextLowerCase.split(";")

                    if (filterValuesToInclude.length <= 1) {
                      return checkContains(valueLowerCase, filterTextLowerCase);
                    } else {
                      return filterValuesToInclude.includes(valueLowerCase);
                    }
                  case 'notContains':
                    const filterValuesToExclude = filterTextLowerCase.split(";")

                    if (filterValuesToExclude.length <= 1) {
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

          if (columndef.field.includes("REFNR")) {
            columndef.maxWidth = 120;
          }

          if (columndef.field.includes("HERST")) {
            columndef.maxWidth = 85;
          }

          if (columndef.field == "FZGTYPBE") {
            columndef.minWidth = 180;
          }

          if (columndef.field.includes("LIELA")) {
            columndef.maxWidth = 80;
          }


          if (columndef.field.includes("LIEPL")) {
            columndef.maxWidth = 80;
          }

        }
        this.haupttabelle_columnDefs = data.columndef;

        this.haupttabelleGrid.api.setRowData(data.rowdata);


        this.haupttabelleGrid.api.setFilterModel(filters);
        this.haupttabelleGrid.api.forEachNode((node: RowNode, index: number) => {
          // adapt with you own unique role-id rule
          const selectNode = selectedRows.some((row) => { return row.FZDREFNR === node.data.FZDREFNR; });

          if (selectNode) {
            node.setSelected(true, false);
          }
        });



        this.get_Status();

        setTimeout(() => {
          this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 200);

        this.haupttabelle_anzahl_auftraege = this.haupttabelleGrid.api.getDisplayedRowCount();

      }

    })
  }


  getAnzahlFiltered() {

    if (this.haupttabelle_anzahl_auftraege == "-") {
      return null;
    }

    if (this.haupttabelleGrid.api !== undefined) {
      let anzahl_filtered = this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length;

      if (anzahl_filtered == this.haupttabelle_anzahl_auftraege) {
        return null;
      }

      return this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length;
    }

    return null;
  }

  calcWorkingDays(fromDate, days) {
    var count = 0;
    while (count < days) {
      fromDate.setDate(fromDate.getDate() + 1);
      if (fromDate.getDay() != 0 && fromDate.getDay() != 6) // Skip weekends
        count++;
    }
    return fromDate;
  }

  speichereKaeuferVerkaeufer() {
    this.indexKaeuferVerkauefer = null;
    let params = new HttpParams();
    params = params.append("FZETXT50B", this.inputVerkaeufer);
    params = params.append("FZETXT50C", this.inputKaeufer);
    params = params.append("fzgs_json", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)));

    this.dataService.call('AuftragsverwaltungView', 'speichern_TAB_VERKAEUFER', params).subscribe((data) => {

      if (data != null) {

        this.alertService.addToast_Success(this.translate.instant('KÄUFER/VERKÄUFER_INFORMATIONEN'), this.translate.instant('DIE_ÄNDERUNGEN_WURDEN_IM_SYSTEM_GESPEICHERT'));

        this.get_TabInfo();
        this.get_Status();

      }
    })
  }




  openTerminDatePicker() {
    this.terminDatePicker.instance.show();
  }






  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function (column) {
      allColumnIds.push(column.colId);
    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }




  updateHaupttabelle() {
    let params = new HttpParams();
    params = params.append("fzgs", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)));
    this.dataService.call('AuftragsverwaltungView', 'getHauptTabelle', params).subscribe((data) => {

      if (data != null) {

        this.haupttabelleGrid.api.updateRowData({
          update: data.rowdata
        });
      }

      this.haupttabelle_anzahl_auftraege = this.haupttabelleGrid.api.getDisplayedRowCount();

      this.get_Status();
      this.get_TabInfo();


    })
  }






  onFilterTextBoxChanged() {
    var tmpObject = <HTMLInputElement>document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null) {
        this.hauptTabs_berechtigung = data[4];
        this.selectedTab = parseInt(this.hauptTabs_berechtigung.indexOf("1"));

        console.log(data);
        this.hauptTabs_speichern_berechtigung = data[21];


        $('[href="#tab-' + this.selectedTab + '"]').tab('show');

      }
    })
  }


  tabClicked(tabid) {

    this.selectedTab = tabid;

    if (tabid == 0) {
      this.get_ServicePaketeTabelle();
    } else if (tabid == 1) {
      this.get_ServiceTabelle();
    }
    else if (tabid == 2) {
      this.get_Sperren();
    }
    else if (tabid == 3) {
      this.get_TerminZeiten();

      if (this.information_termindatum == '-') {
        $('#idTermindatum').val('');
      }
    }
    else if (tabid == 4) {
      this.get_Haendler();

      $("#idHaendlerSelect").select2({
        //   placeholder: this.translate.instant("HAENDLER_AENDERN"),
        placeholder: this.translate.instant("HAENDLER_AENDERN"),
        allowClear: true
      });

      $(document).ready(() => {

        $("#idHaendlerSelect").off("select2:select").on("select2:select", () => {
          this.indexHaendler = $("#idHaendlerSelect").val();
        });
      });


    }
    else if (tabid == 5) {
      this.get_Lieferadresse();


      $("#idLieferadresseSelect").select2({
        placeholder: this.translate.instant("LIEFERADRESSE_AENDERN"),
        allowClear: true
      });

      $(document).ready(() => {

        $("#idLieferadresseSelect").off("select2:select").on("select2:select", () => {
          this.indexLieferadresse = $("#idLieferadresseSelect").val();
        });
      })



    } else if (tabid == 6) {
      this.indexKaeuferVerkauefer = 6;
    }

    //       this.selectedTab = tabid;

  }


  selectedLieferadresse(index) {
    if (index == "") {
      this.lieferadresse_beschreibung = "-";
      this.indexLieferadresse = null;
      return;
    }

    this.indexLieferadresse = index;

    if (index > 0) {

      if (this.lieferadressen[index][3].trim() == '') {
        this.lieferadresse_beschreibung = this.lieferadressen[index][5] + "-" + this.lieferadressen[index][6] + " " + this.lieferadressen[index][7];

      } else {
        this.lieferadresse_beschreibung = this.lieferadressen[index][3] + ",  " + this.lieferadressen[index][5] + "-" + this.lieferadressen[index][6] + " " + this.lieferadressen[index][7];
      }
    }
  }


  selectedHaendler(index) {

    if (index == "") {
      this.haendler_beschreibung = "-";
      this.indexHaendler = null;
      return;
    }

    this.indexHaendler = index;

    if (index > 0) {

      if (this.haendler_adressen[index][3].trim() == '') {
        this.haendler_beschreibung = this.haendler_adressen[index][5] + "-" + this.haendler_adressen[index][6] + " " + this.haendler_adressen[index][7];

      } else {
        this.haendler_beschreibung = this.haendler_adressen[index][3] + ",  " + this.haendler_adressen[index][5] + "-" + this.haendler_adressen[index][6] + " " + this.haendler_adressen[index][7];
      }
    }

  }


  getServiceList() {

    if (this.currentFahrzeug == null) {
      return;
    }

    this.spinnerService.show();

    this.serviceList = [];

    let params = new HttpParams();
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZGTYP', this.currentFahrzeug.FZGTYP);
    params = params.append('FZGTYPGR', this.currentFahrzeug.FZGTYPGR);
    params = params.append('FZGTYPKL', this.currentFahrzeug.FZGTYPKL);
    params = params.append('FZGNEUKZ', this.currentFahrzeug.FZGNEUKZ);
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);



    this.dataService.call('AuftragsverwaltungView', 'getService_hinzufuegen_Liste', params).subscribe((data) => {

      if (data != null) {

        this.serviceList = data;

        if (this.serviceList.length > 0) {
          $('#service_list').modal('show');
        } else {
          this.alertService.addToast_Error(this.translate.instant('SERVICES_HINZUFUEGEN'), this.translate.instant('ES_WURDEN_KEINE_SERVICES_ZUM_HINZUBUCHEN_GEFUNDEN'));
        }

        {




        }



        //        this.onresize(services)

      }
    })
  }

  openPaketeInfoPopover(index) {

    for (var i = 0; i < this.servicePaketList.length; i++) {
      if (i != index) {
        $('#infopopover' + i).popover('hide');
      }
    }

    setTimeout(() => {

      $('#infopopover' + index).popover();

      $('.btn').on('click', function (e) {
      });

    }, 20);
  }



  fillServicePaketPopoverContent(index, packet) {

    var popover_text = "";

    let params = new HttpParams();
    params = params.append("FZDMANDA", packet.ASKMANDA);
    params = params.append("FZDFIRMA", packet.ASKFIRMA);
    params = params.append("HERST", packet.ASKHERST);
    params = params.append("ASPKEY30", packet.ASKKEY30);
    params = params.append("KNDNR", packet.ASKKNDNR);


    //  $('.popover').popover('hide');

    this.dataService.call('AuftragsverwaltungView', 'getDienstleistungen1PaketeList', params).subscribe((data) => {

      if (data != null) {
        data.forEach(service => {
          popover_text += "• " + service.DILBEZ25 + "<br />";
        })


        $('#infopopover' + index).attr('data-content', popover_text);
        $('#infopopover' + index).popover();
      }

    })

  }


  getServicePaketList() {

    if (this.currentFahrzeug == null) {
      return;
    }

    this.servicePaketList = [];


    this.spinnerService.show();



    let params = new HttpParams();
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZGTYP', this.currentFahrzeug.FZGTYP);
    params = params.append('FZGTYPGR', this.currentFahrzeug.FZGTYPGR);
    params = params.append('FZGTYPKL', this.currentFahrzeug.FZGTYPKL);
    params = params.append('FZGNEUKZ', this.currentFahrzeug.FZGNEUKZ);
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);


    this.dataService.call('AuftragsverwaltungView', 'getPaketeService_hinzufuegen_Liste', params).subscribe((data) => {

      if (data != null) {
        this.servicePaketList = data;

        if (this.servicePaketList.length > 0) {
          $('#servicepaket_list').modal('show');

          setTimeout(() => {
            let index = 0;
            for (let paket of this.servicePaketList) {
              this.fillServicePaketPopoverContent(index++, paket);
            }


          }, 100);

        }
        else {
          this.alertService.addToast_Error(this.translate.instant("PAKETE_HINZUFÜGEN"), this.translate.instant("ES_WURDEN_KEINE_SERVICE_PAKETE_ZUM_HINZUBUCHEN_GEFUNDEN!"));
        }

      }
    })
  }




  get_Sperren() {


    if (this.currentFahrzeug == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getTabSperren', params).subscribe((data) => {

      if (data != null) {

        this.sperrenGrid.api.setRowData(data.rowdata);


        setTimeout(() => {
          this.sperrenGrid.api.sizeColumnsToFit();
        }, 100);


      }
    })
  }



  get_KAUEFER_VERKAEUFER() {


    if (this.currentFahrzeug == null) {
      this.information_kaeufer = "-";
      this.information_verkaeufer = "-";
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getTabInfo_FZETXT50B_FZETXT50C', params).subscribe((data) => {

      if (data != null) {
        if (data.FZETXT50B.trim() != '') {
          this.information_kaeufer = data.FZETXT50B;
        }

        if (data.FZETXT50C.trim() != '') {
          this.information_verkaeufer = data.FZETXT50C;
        }

      }
    })
  }




  get_Lieferadresse() {

    this.lieferadresse_beschreibung = "-";
    this.indexLieferadresse = null;

    if (this.currentFahrzeug == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getAdresse_ADRADRNR_ADRNAME1_ADRORT', params).subscribe((data) => {

      if (data != null) {
        this.lieferadressen = data.table;
      }
    })
  }


  get_TerminZeiten() {


    if (this.currentFahrzeug == null) {
      return;
    }

    this.selectedTermindatum = "";

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    //    params = params.append('FZDREFNR', this.haupttabelle_selectedRow.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getTerminTyp_BidiArray', params).subscribe((data) => {

      if (data != null) {
        this.termin_zeiten = data.table;
        try {
          this.termin_zeiten[0][1] = this.translate.instant("UNBESTIMMT");
        } catch (e) {

        }
      }
    })
  }

  selectedTerminUhrzeit(index) {
    // this.selectedTerminzeit = this.termin_zeiten[index][0];

  }

  speichereTermin() {

    let termin_datum;

    if (this.modelTermindatum instanceof Date) {
      termin_datum = moment(this.modelTermindatum).format('DD.MM.YYYY');
    } else {
      termin_datum = this.modelTermindatum;

      if (termin_datum == '') {
        return;
      }
    }


    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);
    params = params.append('FZDTEDAT', termin_datum);
    params = params.append("fzgs", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)));


    if (this.selectedTerminzeit == null) {
      this.selectedTerminzeit = "0000";
    }

    params = params.append('FZDTEZEI', this.selectedTerminzeit);

    this.dataService.call('AuftragsverwaltungView', 'speichern_TAB_TERMIN', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {

        this.alertService.addToast_Success(this.translate.instant('TERMINÄNDERUNG'), this.translate.instant('TERMIN_WURDE_ERFOLGREICH_IM_SYSTEM_GESPEICHERT'));

        //  this.selectedTermindatum = "";
        //this.selectedTerminzeit = null;

        this.updateHaupttabelle();
      }



    })

  }

  get_Haendler() {

    if (this.currentFahrzeug == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    //    params = params.append('FZDREFNR', this.haupttabelle_selectedRow.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getTabHaendler_HAEMANDA_HAEHERST_HAEHAENR_ADRNAME1_ADRPLZ_ADRORT_ADRSTRAS_ADRLAND', params).subscribe((data) => {

      if (data != null) {
        this.haendler_adressen = data.table;

      }
    })
  }


  get_ServicePaketeTabelle() {


    if (this.currentFahrzeug == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZGTYP', this.currentFahrzeug.FZGTYP);
    params = params.append('FZGTYPGR', this.currentFahrzeug.FZGTYPGR);
    params = params.append('FZGTYPKL', this.currentFahrzeug.FZGTYPKL);
    params = params.append('FZGNEUKZ', this.currentFahrzeug.FZGNEUKZ);
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);


    this.dataService.call('AuftragsverwaltungView', 'getPakete_tabelle', params).subscribe((data) => {

      if (data != null) {

        console.log(data.rowdata);
        this.servicepaketeGrid.api.setRowData(data.rowdata);
        this.servicepaketeGrid.api.setHeaderHeight(23);


        setTimeout(() => {
          this.servicepaketeGrid.api.sizeColumnsToFit();
        }, 100);

      }
    })
  }



  get_ServiceTabelle() {

    if (this.currentFahrzeug == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDHERST', this.currentFahrzeug.FZDHERST);
    params = params.append('FZGTYP', this.currentFahrzeug.FZGTYP);
    params = params.append('FZGTYPGR', this.currentFahrzeug.FZGTYPGR);
    params = params.append('FZGTYPKL', this.currentFahrzeug.FZGTYPKL);
    params = params.append('FZGNEUKZ', this.currentFahrzeug.FZGNEUKZ);
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append("FZDREFNR", this.currentFahrzeug.FZDREFNR);



    this.dataService.call('AuftragsverwaltungView', 'getService_tabelle', params).subscribe((data) => {

      if (data != null) {
        //  console.log("miguel 3 "+ data.rowdata);

        this.servicesGrid.api.setRowData(data.rowdata);
        this.servicesGrid.api.setHeaderHeight(23);



        //  if (this.services_columnDefs != null)
        //  {
        //   // alert(this.translate.instant("SERVICE_STATUS"))
        //      data.columndef.push({
        //        field: "DL_STATUS",
        //        filter: "agTextColumnFilter",
        //        headerName: this.translate.instant("SERVICE_STATUS"),
        //        cellClass: (params) => {
        //         alert(JSON.stringify(params));

        //        if (params.value == '0001-01-01')
        //        {
        //          return 'cis-primary-color';
        //        }  else {
        //          return 'cis_status_erledigt';
        //        }


        //      }, valueFormatter:  (params) => {

        //       if (params.value == '0001-01-01')
        //       {
        //        return this.translate.instant("OFFEN");
        //       } else if (params.value !== undefined) {
        //        return this.translate.instant("ERLEDIGT");
        //       }
        //      }
        //      });

        //   //  for (let columndef of data.columndef)
        //   //  {

        //   //    if (columndef.field == 'DLFBEPKT')
        //   //    {
        //   //      columndef.rowGroup = true;
        //   //     columndef.hide = true;
        //   // //    columndef.valueFormatter = gridBetriebspunktFormatter;
        //   //    }


        //   //    if (columndef.field == 'DLFOPIO')
        //   //    {
        //   //      columndef.maxWidth = 130;
        //   //    }

        //   //    if (columndef.field == 'DILBEZ25')
        //   //    {
        //   //      columndef.minWidth = 250;
        //   //      columndef.tooltip = (params) =>  params.value;
        //   //      columndef.cellClass =  "cis-primary-color";
        //   //    }

        //   //    if (columndef.type == 'euDateColumn')
        //   //    {
        //   //      columndef.valueFormatter = euCellRenderer;
        //   //    }
        //   //  }

        //    this.services_columnDefs = data.columndef;
        //  }

        setTimeout(() => {
          this.servicesGrid.api.sizeColumnsToFit();
        }, 100);

      }
    })
  }



  haupttabelle_onSelectionChanged() {
    var selectedRows = this.haupttabelleGrid.api.getSelectedRows();

    if (selectedRows.length == 0) {
      this.haupttabelle_selectedRow = null;
    }


    this.selectedFahrzeuge = [];


    selectedRows.forEach(selectedRow => {
      /*
           this.referenznummer_tabheader = selectedRow.FZDREFNR;
          this.fahrgestellnummer_tabheader = selectedRow.FZDFGNR;
        */

      let typbezeichnung = null;

      if (selectedRow.hasOwnProperty("FZGTYPBE")) {
        typbezeichnung = selectedRow.FZGTYPBE;
      }


      var obj = {
        FZDMANDA: selectedRow.FZDMANDA,
        FZDFIRMA: selectedRow.FZDFIRMA,
        FZDREFNR: selectedRow.FZDREFNR,
        FZDHERST: selectedRow.FZDHERST,
        FZGTYP: selectedRow.FZGTYP,
        FZGTYPGR: selectedRow.FZGTYPGR,
        FZGTYPKL: selectedRow.FZGTYPKL,
        FZGNEUKZ: selectedRow.FZGNEUKZ,
        FZGFZKEN: selectedRow.FZGFZKEN,
        FZGWERK: selectedRow.FZGWERK,
        FZRREKDN: selectedRow.FZRREKDN,
        FZDABSLA: selectedRow.FZDABSLA,
        FZDABSPL: selectedRow.FZDABSPL,
        FZDABSOR: selectedRow.FZDABSOR,
        FZGTYPBE: typbezeichnung,
        FZDFGNR: selectedRow.FZDFGNR

      };
      this.selectedFahrzeuge.push(obj);

      this.haupttabelle_selectedRow = selectedRow;


      //  this.get_Status();


      // this.get_KAUEFER_VERKAEUFER();

    })


    if (this.selectedFahrzeuge.length < this.current_index && this.selectedFahrzeuge.length > 0) {
      this.current_index = this.selectedFahrzeuge.length;
    }

    if (this.haupttabelle_selectedRow != null) {
      this.selectedFahrzeuge.reverse();

      this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

      this.tabClicked(this.selectedTab);
      this.get_TabInfo();

      //this.get_Status();

    }

  }



  nextFahrzeug_rechts() {
    this.current_index++;

    if (this.current_index >= this.selectedFahrzeuge.length) {
      this.current_index = this.selectedFahrzeuge.length;
    }
    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab);

    //  this.get_Status();
    this.get_TabInfo();

  }



  onExcelExport(only_selected) {

    var timeDate = formatDate(new Date(), 'yyyy.MM.dd_hh.mm.ss', 'de');

    console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName: "YMS_" + this.translate.instant("AUFTRAGSVERWALTUNG") + "_" + timeDate + ".xlsx",
      sheetName: this.translate.instant("AUFTRAGSVERWALTUNG"),
      onlySelected: only_selected
    }

    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }



  nextFahrzeug_links() {
    this.current_index--;

    if (this.current_index <= 1) {
      this.current_index = 1;
    }

    this.currentFahrzeug = this.selectedFahrzeuge[this.current_index - 1];

    this.tabClicked(this.selectedTab);

    //  this.get_Status();
    this.get_TabInfo();

  }


  refreshHaupttabelle() {
    // this.haupttabelle_selectedRow = null;


    this.information_kaeufer = "-";
    this.information_verkaeufer = "-";
    this.information_termindatum = "-";
    this.information_eingang = "-";
    this.information_liefername = "-";
    this.information_fahrgestellnummer = "-";

    this.status_list = [];

    //  this.haupttabelleGrid.api.deselectAll();

    this.set_HauptTabelle();
  }


  servicepakete_onSelectionChanged() {
    var selectedRows = this.servicesGrid.api.getSelectedRows();
    this.selectedServicepakete = [];

    selectedRows.forEach(selectedRow => {

      var obj = {
        ASKFIRMA: selectedRow.ASKFIRMA,
        ASKHERST: selectedRow.ASKHERST,
        ASKKEY30: selectedRow.ASKKEY30,
        ASKKNDNR: selectedRow.ASKKNDNR,
        ASKBEZ35: selectedRow.ASKBEZ35
      };
      this.selectedServicepakete.push(obj);

      this.haupttabelle_selectedRow = selectedRow;

    })
  }

  get_Status() {

    let params = new HttpParams();
    // params = params.append('FZDMANDA', this.haupttabelle_selectedRow.FZDMANDA);
    // params = params.append('FZDFIRMA', this.haupttabelle_selectedRow.FZDFIRMA);
    // params = params.append('FZDREFNR', this.haupttabelle_selectedRow.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getStatus_List_Programm', params).subscribe((data) => {

      if (data != null) {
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



  get_TabInfo() {

    if (this.currentFahrzeug == null) {
      return;
    }

    let params = new HttpParams();
    params = params.append('FZDMANDA', this.currentFahrzeug.FZDMANDA);
    params = params.append('FZDFIRMA', this.currentFahrzeug.FZDFIRMA);
    params = params.append('FZDREFNR', this.currentFahrzeug.FZDREFNR);

    this.dataService.call('AuftragsverwaltungView', 'getTabInfo_CIS', params).subscribe((data) => {

      if (data != null) {

        if (data.FZDTEDAT != '01.01.0001') {
          this.information_termindatum = data.FZDTEDAT;
        } else {
          this.information_termindatum = '-';
        }


        if (data.FZDEIDAT != '01.01.0001') {
          this.information_eingang = data.FZDEIDAT;
        } else {
          this.information_eingang = '-';
        }

        this.information_fahrgestellnummer = data.FZDFGNR;
        this.information_liefername = data.FZDLIEN1;
        this.information_lieferstrasse = data.FZDLIEST;
        this.information_lieferort = data.FZDLIEPL + "-" + data.FZDLIEOR;
        this.information_kaeufer = data.Käufer;
        this.information_verkaeufer = data.Verkäufer;
        this.inputKaeufer = data.Käufer;
        this.inputVerkaeufer = data.Verkäufer;
        this.information_typbezeichnung = data.FZGTYPBE;

        if (this.currentFahrzeug.FZGTYPBE == null) {
          this.currentFahrzeug.FZGTYPBE = data.FZGTYPBE;
        }
        //this.information_farbe = data.FARBE;

      }
    })

  }



  get_Servicepakete_ContextMenuItems(params) {

    var result: any;
    if (params.node) {

      if (!params.node.isSelected())
        params.node.setSelected(true);


      try {

        if (this.hauptTabs_speichern_berechtigung.charAt(8) == '0') {
          return result;
        }
      } catch (e) {

        return result;

      }

      if (params.node.data.STATUS == 'STATUS_BESTAETIGT' || params.node.data.STATUS == 'STATUS_BEAUFTRAGT') {
        result = this.servicePaketStornieren(params);
      }
    }
    return result;
  }




  get_Services_ContextMenuItems(params) {

    var result: any;
    if (params.node) {

      if (!params.node.isSelected())
        params.node.setSelected(true);

      try {

        if (this.hauptTabs_speichern_berechtigung.charAt(7) == '0') {
          return result;
        }
      } catch (e) {

        return result;

      }

      if (params.node.data.STATUS == 'STATUS_BESTAETIGT' || params.node.data.STATUS == 'STATUS_BEAUFTRAGT') {
        result = this.serviceStornieren(params);
      }
    }
    return result;
  }


  servicePaketStornieren(params) {
    var result = [
      {
        name: this.translate.instant("SERVICEPAKET_STORNIEREN"),
        action: () => {
          this.getSelectedRow_ServicePaket();
          this.callServicePaketStornieren();

        },
        icon: '<i class="fa fa-trash"></i>'
      }
    ];
    return result;
  }

  getSelectedRow_ServicePaket() {

    var selectedRows = this.servicepaketeGrid.api.getSelectedRows();

    this.selectedStornierServicePaket = [];


    selectedRows.forEach(selectedRow => {


      var obj = {
        BEABESPOS: selectedRow.BEABESPOS,
        BEABESTNR: selectedRow.BEABESTNR,
        BEAERDAT: selectedRow.BEAERDAT,
        BEAERUSR: selectedRow.BEAERUSR,
        BEAERZEI: selectedRow.BEAERZEI,
        BEAFIRMA: selectedRow.BEAFIRMA,
        BEAMANDA: selectedRow.BEAMANDA,
        BEAOPTIO: selectedRow.BEAOPTIO,
        BEWEBKID: selectedRow.BEWEBKID,
        DILBEZ25: selectedRow.DILBEZ25,
        DLFERLDA: selectedRow.DLFERLDA,
        ERSTELLDATUM: selectedRow.ERSTELLDATUM,
        STATUS: selectedRow.STATUS,
        BEAREFNR: selectedRow.BEAREFNR,
        BEAREKND: selectedRow.BEAREKND,
        BEAHERST: selectedRow.BEAHERST
      };
      this.selectedStornierServicePaket.push(obj);
    })

  }


  getSelectedRow_Service() {

    var selectedRows = this.servicesGrid.api.getSelectedRows();

    this.selectedStornierService = [];


    selectedRows.forEach(selectedRow => {

      var obj = {
        BEAFIRMA: selectedRow.BEAFIRMA,
        ERSTELLDATUM: selectedRow.ERSTELLDATUM,
        BEWEBKID: selectedRow.BEWEBKID,
        BEAERZEI: selectedRow.BEAERZEI,
        BEAERUSR: selectedRow.BEAERUSR,
        DLFERLDA: selectedRow.DLFERLDA,
        STATUS: selectedRow.STATUS,
        BEAERDAT: selectedRow.BEAERDAT,
        DILBEZ25: selectedRow.DILBEZ25,
        BEAMANDA: selectedRow.BEAMANDA,
        BEABESTNR: selectedRow.BEABESTNR,
        BEAOPTIO: selectedRow.BEAOPTIO,
        BEAREFNR: selectedRow.BEAREFNR,
        BEABESPOS: selectedRow.BEABESPOS,
        BEAREFPO: selectedRow.BEAREFPO
      };

      this.selectedStornierService.push(obj);
    })
  }



  callServiceStornieren() {


    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('services', JSON.stringify(this.selectedStornierService));

    this.dataService.call('AuftragsverwaltungView', 'loeKz_TAB_SERVICES', params).subscribe((data) => {


      this.spinnerService.hide();

      if (data != null) {

        this.alertService.addToast_Success(this.translate.instant('SERVICE_STORNIERT'), this.translate.instant('AUSGEWÄHLTER_SERVICE_WURDE_ERFOLGREICH_STORNIERT!'));

        this.get_ServiceTabelle();
        this.get_Status();

      }
    })
  }




  callServicePaketStornieren() {


    this.spinnerService.show();
    let params = new HttpParams();
    params = params.append('services', JSON.stringify(this.selectedStornierServicePaket));

    this.dataService.call('AuftragsverwaltungView', 'loeKz_TAB_SRVPAKETE', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {
        this.alertService.success(this.translate.instant("SERVICEPAKET_STORNIEREN"), this.translate.instant("AUSGEWÄHLTER_SERVICE_WURDE_ERFOLGREICH_STORNIERT!"));
        this.get_ServicePaketeTabelle();
        this.get_Status();

      }
    })
  }




  serviceStornieren(params) {


    var result = [
      {
        name: this.translate.instant("SERVICE_STORNIEREN"),
        action: () => {

          this.getSelectedRow_Service();
          this.callServiceStornieren();
        },
        icon: '<i class="fa fa-trash"></i>'
      }
    ];
    return result;
  }



  addToSelectedServices() {

    this.selectedServices = []
    this.serviceList.filter(c => c.checked).forEach(c => {

      let service =
      {
        KDDOPTIO: c.KDDOPTIO,
        KDDMANDA: c.KDDMANDA,
        KDDRECKZ: c.KDDRECKZ,
        DILBEZ25: c.DILBEZ25,
        KDDKNDNR: c.KDDKNDNR,
        KDDBEPKT: c.KDDBEPKT,
        KDDFIRMA: c.KDDFIRMA,
        DILFIRMA: c.DILFIRMA
      };
      this.selectedServices.push(service);
    })
  }



  addToSelectedServicePakete() {

    this.selectedServicepakete = []
    this.servicePaketList.filter(c => c.checked).forEach(c => {

      let servicepaket =
      {
        ASKFIRMA: c.ASKFIRMA,
        KSPRECKZ: c.KSPRECKZ,
        ASKMANDA: c.ASKMANDA,
        ASKHERST: c.ASKHERST,
        ASKKEY30: c.ASKKEY30,
        ASKKNDNR: c.ASKKNDNR,
        ASKBEZ35: c.ASKBEZ35
      };

      this.selectedServicepakete.push(servicepaket);
    })
  }



  servicesAnlegen() {

    this.spinnerService.show();

    this.ServiceAnlegenisClicked = true;

    let params = new HttpParams();
    params = params.append('services', JSON.stringify(this.selectedServices));
    params = params.append("fzgs", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)))

    this.dataService.call('AuftragsverwaltungView', 'speichern_TAB_SERVICES', params).subscribe((data) => {
      this.spinnerService.hide();

      if (data != null) {
        this.alertService.addToast_Success(this.translate.instant('SERVICES_HINZUGEFUEGT'), this.translate.instant('AUSGEWÄHLTE_DIENSTLEISTUNGEN_WURDEN_ERFOLGREICH_HINZUGEBUCHT'))
      }

      $('#service_list').modal('hide');
      this.ServiceAnlegenisClicked = false;

      this.get_ServiceTabelle();
      this.get_Status();
    })
  }




  paketeAnlegen() {

    this.spinnerService.show();

    this.PaketAnlegenisClicked = true;

    let params = new HttpParams();
    params = params.append('servicepakete', JSON.stringify(this.selectedServicepakete));
    params = params.append("fzgs", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)))


    this.dataService.call('AuftragsverwaltungView', 'speichern_TAB_SRVPAKETE', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {

        this.alertService.addToast_Success(this.translate.instant('PAKET_HINZUGEFÜGT'),
          this.translate.instant('AUSGEWÄHLTE_PAKETE_WURDEN_ERFOLGREICH_HINZUGEBUCHT!'))

      }

      $('#servicepaket_list').modal('hide');

      this.PaketAnlegenisClicked = false;

      this.get_ServicePaketeTabelle();
      this.get_Status();

    })
  }




  speichereLieferadresse() {

    if (this.indexLieferadresse == null && this.indexLieferadresse == '') {
      this.indexLieferadresse = null;
      return;
    }

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('adrname1', this.lieferadressen[this.indexLieferadresse][1]);
    params = params.append('adrname2', this.lieferadressen[this.indexLieferadresse][2]);
    params = params.append('adrname3', this.lieferadressen[this.indexLieferadresse][3]);
    params = params.append('adrstrasse', this.lieferadressen[this.indexLieferadresse][4]);
    params = params.append('adrland', this.lieferadressen[this.indexLieferadresse][5]);
    params = params.append('adrplz', this.lieferadressen[this.indexLieferadresse][6]);
    params = params.append('adrort', this.lieferadressen[this.indexLieferadresse][7]);

    params = params.append("fzgs", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)))

    this.dataService.call('AuftragsverwaltungView', 'speichern_TAB_ADRESSE', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {
        //  this.getHauptTabelle();


        this.alertService.addToast_Success(this.translate.instant('LIEFERADRESSE_ÄNDERN'), this.translate.instant('DIE_LIEFERADRESSE_WURDE_ERFOLGREICH_GEÄNDERT!'));


        this.updateHaupttabelle();
      }
    })
  }

  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length > 0) {
      setTimeout(() => {
        gridApi.sizeColumnsToFit();
      }, 3);
    }
  }

  speichereHaendler() {


    if (this.haendler_adressen == null && this.haendler_adressen == '') {
      this.haendler_adressen = null;
      return;
    }

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('adrname1', this.haendler_adressen[this.indexHaendler][1]);
    params = params.append('adrname2', this.haendler_adressen[this.indexHaendler][2]);
    params = params.append('adrname3', this.haendler_adressen[this.indexHaendler][3]);
    params = params.append('adrstrasse', this.haendler_adressen[this.indexHaendler][4]);
    params = params.append('adrland', this.haendler_adressen[this.indexHaendler][5]);
    params = params.append('adrplz', this.haendler_adressen[this.indexHaendler][6]);
    params = params.append('adrort', this.haendler_adressen[this.indexHaendler][7]);

    params = params.append("fzgs", JSON.stringify(this.getFahrzeugArray(this.currentFahrzeug)))

    this.dataService.call('AuftragsverwaltungView', 'speichern_TAB_HAENDER_NUMMER', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {

        this.alertService.addToast_Success(this.translate.instant('HÄNDLERÄNDERUNG'), this.translate.instant('DIE_HÄNDLERADRESSE_WURDE_ERFOLGREICH_GEÄNDERT!'));

        this.updateHaupttabelle();
      }
    })
  }

  statusFormatter(params) {

    if (params.value == 'STATUS_REGELPROZESS') {
      return this.translate.instant("Offen");
    }

    if (params.value == 'STATUS_BEAUFTRAGT') {
      return this.translate.instant("SYSTEM_BEAUFTRAGT");
    }


    if (params.value == 'STATUS_ERLEDIGT') {
      return this.translate.instant("SYSTEM_ERLEDIGT");
    }


    if (params.value == 'STATUS_BESTAETIGT') {
      return this.translate.instant("SYSTEM_BESTAETIGT");
    }

    if (params.value == 'STATUS_ABGELEHNT') {
      return this.translate.instant("SYSTEM_ABGELEHNT");
    }


    return params.value;
  }
}


function checkContains(target, lookingFor) {
  return target && target.indexOf(lookingFor) >= 0;
}



function euCellRenderer(params) {

  if (params.value == '0001-01-01') {
    return "-";
  }
  return moment(params.value).format('DD.MM.YYYY');
}

function euDateFormatter(params) {

  return params.value.substring(8, 10) + "." + params.value.substring(5, 7) + "." + params.value.substring(0, 4);
}







