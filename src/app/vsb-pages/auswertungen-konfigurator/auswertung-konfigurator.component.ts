
import { AuswertungBerechtigung } from './../../../models/auswertung_berechtigung';
import { mobiscroll, MbscListviewOptions, MbscScrollerOptions } from '@mobiscroll/angular';
import { TranslateService } from '@ngx-translate/core';
import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { DataService } from '../../vsb-providers/data.service';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { GlobalService } from '../../vsb-providers/global.service';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';

declare var $: any;
declare var moment;

mobiscroll.settings = {
  lang: 'de',
  theme: 'ios',
  themeVariant: 'light'
};

@Component({
  selector: 'app-auswertung-konfigurator',
  templateUrl: './auswertung-konfigurator.component.html',
  styleUrls: ['./auswertung-konfigurator.component.scss'],
})
export class AuswertungenKonfiguratorComponent implements OnInit {

  @ViewChild('berechtigungScroller') berechtigungScroller: any;
  @ViewChild('vorschauTabelleGrid') vorschauTabelleGrid;

  getRowNodeId;
  selectedAuswertung = null;
  berechtigung_list = [];
  disable_selected_view = true;
  abfrage_name_hinzufuegen = "";
  auswertungen_list = [];
  auswertungen_list_default = [];
  zuordnung_changed = false;
  excelStyles;
  column_sql_filter = "";
  ignore_filter_sql = false;
  filter_save: any;
  refresh_button_disable = false;
  haupttabelle_columnTypes;
  vorschauTabelle_defaultColDef;
  vorschauTabelle_columnTypes;
  vorschauTabelle_columnDefs;
  filterAuswertungSearch = "";
  vorschauTabelle_rowData: any[];


  selected_auswertung_default = {
    "namen_bearbeiten_namen": "",
    "namen_bearbeiten_beschreibung": "",
    "namen_bearbeiten_neu_namen_aendern": "",
    "namen_bearbeiten_neu_name_aendern_input": "",
    "datenrechte_datenrechte": [],
    "datenrechte_colums": [],
    "datenrechte_datenrechte_der_abfrage": [],
    "abfrage_select": "",
    "abfrage_from": "",
    "abfrage_where": "",
    "abfrage_group_by": "",
    "abfrage_order_by": "",
    "abfrage_info_felder": "",
    "abfrage_check": "",
    "eingabefelder_colums_aktiv": [],
    "namen_all_list": [],

  }



  selected_auswertung = Object.assign({}, this.selected_auswertung_default);

  formSettings = {
    lang: 'de',
    theme: 'ios',
    themeVariant: 'light'
  };
  selected_auswertung_server = Object.assign({}, this.selected_auswertung_default);
  rowGroupPanelShow: string;
  vorschaugrid = false;


  filterAuswertungen(input) {

    let val = input;
    this.auswertungen_list = this.auswertungen_list_default.filter(function (data) {
      //  return zone.toLowerCase().includes(val.toLowerCase());
      return data.toLowerCase().trim().indexOf(val.toLowerCase().trim()) !== -1;
    });
  }

  show_input_neueabfrage = false;
  datenrechte_scroller = [];
  feldname_scroller = [];
  scrollerBubbleSettings: MbscScrollerOptions = {
    display: 'bubble',

    onSet: (event, inst) => {
      const data = inst.getArrayVal();

      let auswertungberechtigung = new AuswertungBerechtigung();

      auswertungberechtigung.column_feld = data[0];
      auswertungberechtigung.datenrecht_id = data[1];
      auswertungberechtigung.datenrecht_display = this.selected_auswertung.datenrechte_datenrechte.find(k => k.id == auswertungberechtigung.datenrecht_id).name;


      if (auswertungberechtigung.column_feld !== undefined || auswertungberechtigung.datenrecht_id !== undefined) {
        this.selected_auswertung.datenrechte_datenrechte_der_abfrage.push(auswertungberechtigung);

        this.setSelectedAuswertung(false);
      }
    },

    wheels: [
      [{
        label: 'Spaltenname',
        //  data: this.selected_auswertung.datenrechte_datenrechte
        //  data: this.datenrechte_scroller,
        data: this.feldname_scroller

      }, {
        label: 'Berechtigung',
        //    data:this.selected_auswertung.datenrechte_colums
        data: this.datenrechte_scroller



      }]
    ]
  };

  constructor(public spinnerService: NgxLoadingSpinnerService , public globalService: GlobalService, private translate: TranslateService, private _script: ScriptLoaderService, private dataService: DataService, private alertService: AlertService) {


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

    this.rowGroupPanelShow = "always";

    this.vorschauTabelle_defaultColDef = {
      resizable: true,
      editable: false,
      floatingFilter: true,
      sortable: true,
      filterParams: {
        suppressAndOrCondition: true
      },
      enableRowGroup: true,
      suppressMenu: false
    };

    this.getRowNodeId = function (data) {
      return data.ROW_NUMBER;
    };


  };


  deleteBerechtigungListElement(element) {

    let index = this.selected_auswertung.datenrechte_datenrechte_der_abfrage.indexOf(element);

    if (index !== -1) {
      this.selected_auswertung.datenrechte_datenrechte_der_abfrage.splice(index, 1);

      this.setSelectedAuswertung(false);
    }

  }
  ngOnInit() {
    this.getAuswertungenList();

  }

  ngAfterViewInit(): void {
    //this._script.load('./assets/js/scripts/form-plugins.js');
  }

  neueAuswertung() {
    this.abfrage_name_hinzufuegen = "";
    this.show_input_neueabfrage = !this.show_input_neueabfrage;
    this.disable_selected_view = true;
    this.selectedAuswertung = null;
    this.selected_auswertung = this.selected_auswertung_default;
  }




  setNeueAuswertung() {

    let neu_auswertung = this.selected_auswertung;

    neu_auswertung.namen_bearbeiten_namen = this.abfrage_name_hinzufuegen;

    let params = new HttpParams();
    params = params.append('json', encodeURIComponent(JSON.stringify(neu_auswertung)));

    this.dataService.call('AuswertungenKonfigurierenView', 'setNeueAuswertung', params).subscribe((data) => {
      if (data != null) {
        console.log("NEUE AUSWERTUNG");
        console.log(this.selected_auswertung);

        this.selected_auswertung = data;

        this.fillBerechtigungenScrollers();

        if (this.selected_auswertung.hasOwnProperty("namen_bearbeiten_namen")) {
          this.show_input_neueabfrage = false;
          this.abfrage_name_hinzufuegen = "";
          this.selectedAuswertung = this.selected_auswertung.namen_bearbeiten_namen;
          this.disable_selected_view = false;
          this.selected_auswertung.namen_bearbeiten_neu_name_aendern_input = this.selected_auswertung.namen_bearbeiten_namen;
        }

        this.auswertungen_list = data.namen_all_list;
        this.auswertungen_list_default = data.namen_all_list;

        setTimeout(() => {
          this.filterAuswertungen(this.filterAuswertungSearch);
        }, 10);
      }
    })
  }


  deleteSelectedAuswertung() {

    let params = new HttpParams();
    params = params.append('name', this.selected_auswertung.namen_bearbeiten_namen);

    this.dataService.call('AuswertungenKonfigurierenView', 'deleteSelectedAuswertung', params).subscribe((data) => {
      if (data != null) {
        this.disable_selected_view = true;
        this.selectedAuswertung = null;
        this.selected_auswertung = this.selected_auswertung_default;

        this.auswertungen_list = data.namen_all_list;
        this.auswertungen_list_default = data.namen_all_list;

        setTimeout(() => {
          this.filterAuswertungen(this.filterAuswertungSearch);
        }, 10);

      }
    })
  }

  checkAbfrageChanged() {

    console.log(this.selected_auswertung_server.abfrage_select +"/"+this.selected_auswertung.abfrage_select)

    if (this.selected_auswertung_server.abfrage_select != this.selected_auswertung.abfrage_select) {
      return true;
    }


    if (this.selected_auswertung_server.abfrage_from != this.selected_auswertung.abfrage_from) {
      return true;
    }


    if (this.selected_auswertung_server.abfrage_where != this.selected_auswertung.abfrage_where) {
      return true;
    }


    if (this.selected_auswertung_server.abfrage_group_by != this.selected_auswertung.abfrage_group_by) {
      return true;
    }

    if (this.selected_auswertung_server.abfrage_order_by != this.selected_auswertung.abfrage_order_by) {
      return true;
    }

    return false;
  }


  getAuswertungenList() {
    let params = new HttpParams();
    this.dataService.call('AuswertungenKonfigurierenView', 'getAuswertungenList', params).subscribe((data) => {
      if (data != null) {

        console.log(data);
        this.auswertungen_list = data.namen_all_list;
        this.auswertungen_list_default = data.namen_all_list;

        setTimeout(() => {
          this.filterAuswertungen(this.filterAuswertungSearch);
        }, 10);

        setTimeout(() => {
          $('.scroller').each(function () {
            $(this).slimScroll({
              height: $(this).attr('data-height') || '100%',
              color: $(this).attr('data-color') || '#71808f',
              railOpacity: '0.9',
              size: '4px',
            });
          });
        });
      }
    })
  }


  changeSelectedAuswertungName() {

    this.spinnerService.show();
    let params = new HttpParams();
    params = params.append('name', this.selected_auswertung.namen_bearbeiten_namen);
    params = params.append('neuname', this.selected_auswertung.namen_bearbeiten_neu_name_aendern_input);
    params = params.append('beschreibung', this.selected_auswertung.namen_bearbeiten_beschreibung);

    this.dataService.call('AuswertungenKonfigurierenView', 'setSelectedAuswertungNameAendern', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {
        console.log("getSelectedAuswertung");
        console.log(data);

        this.selected_auswertung = data;
        this.selected_auswertung_server = data;

       // this.fillBerechtigungenScrollers();

        if (this.selected_auswertung.hasOwnProperty("namen_bearbeiten_namen")) {
          this.alertService.addToast_Success(this.translate.instant("SQL_ABFRAGE"), this.translate.instant("NAME_DER_SQL_ABFRAGE_ANGEPASST"));

          this.selectedAuswertung = this.selected_auswertung.namen_bearbeiten_namen;
           this.disable_selected_view = false;

          this.selected_auswertung.namen_bearbeiten_neu_name_aendern_input = this.selected_auswertung.namen_bearbeiten_namen;
        }

        this.auswertungen_list = data.namen_all_list;
        this.auswertungen_list_default = data.namen_all_list;

        setTimeout(() => {
          this.filterAuswertungen(this.filterAuswertungSearch);
        }, 10);
      }
    })
  }


  setSelectedAuswertung(showSuccessToast) {

    let abfrage_gesamt = this.selected_auswertung.abfrage_select.toUpperCase() + " " + this.selected_auswertung.abfrage_from.toUpperCase() + " " +
      this.selected_auswertung.abfrage_where.toUpperCase() + " " + this.selected_auswertung.abfrage_group_by.toUpperCase() + " " + this.selected_auswertung.abfrage_order_by.toUpperCase();

    if (!this.selected_auswertung.abfrage_select.toUpperCase().includes("SELECT")) {
      this.alertService.addToast_Error(this.translate.instant("SQL_ABFRAGE"), this.translate.instant("ABFRAGE_MIT_SELECT_DEFINIEREN"));
      return;
    }

    if (abfrage_gesamt.includes("DELETE") || abfrage_gesamt.includes("UPDATE") || abfrage_gesamt.includes("ALTER TABLE") || abfrage_gesamt.includes("INSERT") || abfrage_gesamt.includes("DROP") || abfrage_gesamt.includes("CREATE")) {
      this.alertService.addToast_Error(this.translate.instant("SQL_ABFRAGE"), this.translate.instant("ABFRAGE_UNGUELTIGE_SQL_BEFEHLE"));
      return;
    }




    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('json', encodeURIComponent(JSON.stringify(this.selected_auswertung)));

    this.dataService.call('AuswertungenKonfigurierenView', 'setSelectedAuswertungPruefenSpeichern', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {

        this.selected_auswertung = data;
        this.selected_auswertung_server = data;

        //this.fillBerechtigungenScrollers();

        console.log("setSelectedAuswertungPruefenSpeichern");
        console.log(this.selected_auswertung);

        if (this.selected_auswertung.hasOwnProperty("namen_bearbeiten_namen")) {

          if (showSuccessToast) {
            this.alertService.addToast_Success(this.translate.instant("SQL_ABFRAGE"), this.translate.instant("ABFRAGE_ERFOLGREICH_GEPRUEFT_GESPEICHERT"));
            this.disable_selected_view = false;
          }

          this.selected_auswertung.namen_bearbeiten_neu_name_aendern_input = this.selected_auswertung.namen_bearbeiten_namen;
        }
      }
    })
  }


  fillBerechtigungenScrollers() {

    this.datenrechte_scroller = [];
    this.feldname_scroller = [];

    this.selected_auswertung.datenrechte_datenrechte.forEach(element => {

      let scroller_element = { 'value': '', 'display': '' };
      scroller_element.value = element.id;
      scroller_element.display = element.name;

      if (scroller_element.display.length > 22) {
        scroller_element.display = scroller_element.display.substring(0, 22);
      }

      this.datenrechte_scroller.push(scroller_element);

    });


    this.selected_auswertung.datenrechte_colums.forEach(element => {

      let scroller_element = { 'value': '', 'display': '' };
      scroller_element.value = element.value;
      scroller_element.display = element.display;

      this.feldname_scroller.push(scroller_element);

    });

  /*  this.berechtigungScroller.instance.changeWheel({
      0: {
        data: this.feldname_scroller
      }, 1: {
        data: this.datenrechte_scroller
      }
    }, 300);
    */


    this.selected_auswertung.datenrechte_datenrechte_der_abfrage.forEach(element => {

      element.datenrecht_display = this.selected_auswertung.datenrechte_datenrechte.find(k => k.id == element.datenrecht_id).name;

    });


  }



  getSelectedAuswertung(name) {

    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('name', name)
    this.dataService.call('AuswertungenKonfigurierenView', 'getSelectedAuswertung', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null) {
        console.log("getSelectedAuswertung");
        console.log(data);
        this.selected_auswertung = data;
        this.selected_auswertung_server = {...this.selected_auswertung};

      //  this.fillBerechtigungenScrollers();


        if (this.selected_auswertung.hasOwnProperty("namen_bearbeiten_namen")) {
          this.disable_selected_view = false;

          this.selected_auswertung.namen_bearbeiten_neu_name_aendern_input = this.selected_auswertung.namen_bearbeiten_namen;

        }


        //    console.log(JSON.stringify(data));
        // this.rowData2 = data;

      }
    })
  }

  removeHeaderNames() {
    var columnDefs = this.vorschauTabelleGrid.getColumnDefs();
    columnDefs.forEach(function (colDef, index) {
      colDef.headerName = undefined;
    });
    this.vorschauTabelleGrid = columnDefs;
  }


  disableButtonBezeichnungAendern() {

    if (this.selected_auswertung.namen_bearbeiten_neu_name_aendern_input == this.selected_auswertung.namen_bearbeiten_namen) {
      return true;
    } else {
      false;
    }

  }



  refreshVorschau() {

    this.vorschauTabelleGrid.api.deselectAll();
    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append("column_sql_filter", encodeURIComponent(this.globalService.encrypt(this.column_sql_filter)));
    params = params.append("name", this.selectedAuswertung)
    params = params.append("ohneBerechtigung", "1");

    this.dataService.call('AuswertungenTableView', 'getHauptTabelle_NEU', params).subscribe((data) => {

      this.spinnerService.hide();

      this.refresh_button_disable = false;
      this.vorschauTabelleGrid.api.hideOverlay();

      if (data != null) {

        $('#vorschau_auswertung').modal('show');


        console.log(data);

        for (let columndef of data.columndef) {
          if (columndef.field == "ROW_NUMBER") {
            columndef.hide = true;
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

          if (columndef.field.includes("REIHE")) {
            columndef.maxWidth = 80;
          }

          if (columndef.field.includes("PLATZ")) {
            columndef.maxWidth = 80;
          }

          if (columndef.field.includes("FGNR")) {
            columndef.minWidth = 200;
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
        this.vorschauTabelle_columnDefs = data.columndef;
        this.vorschauTabelleGrid.api.setColumnDefs(data.columndef);


        this.addFilterChangeEvent();


        var filters = this.vorschauTabelleGrid.api.getFilterModel();

        console.log(filters);

        this.vorschauTabelleGrid.api.setRowData(data.rowdata);

        this.vorschauTabelleGrid.api.setFilterModel(filters);

        //    this.get_Status();

        setTimeout(() => {
          this.onresize(this.vorschauTabelleGrid.api, this.vorschauTabelleGrid.columnApi, this.vorschauTabelle_columnDefs);
        }, 200);

        //  this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();

      }

    })
  }






  addFilterChangeEvent() {

    setTimeout(() => {


      this.vorschauTabelleGrid.api.eventService.addEventListener('filterChanged', (e) => {

        let sql_where_filter = "";
        let filterText = "";

        var filters = this.vorschauTabelleGrid.api.getFilterModel();

        if (this.ignore_filter_sql || JSON.stringify(filters) == JSON.stringify(this.filter_save) || this.refresh_button_disable == true) {
          this.ignore_filter_sql = false;
          return;
        }


        this.filter_save = this.vorschauTabelleGrid.api.getFilterModel();


        console.log(filters);

        Object.keys(filters).forEach(key => {


          key = key.split("_")[0];

          let filter = filters[key];

          filterText = filter["filter"];


          if (filter["filterType"] == "text") {

            filterText = filter["filter"].replace(/'/g, "&quote").replace("DELETE", "").replace("UPDATE", "").replace("INSERT", "").replace("TRUNCATE", "").replace("FROM", "").replace("DROP", "").replace("FROM", "").replace("ALTER", "").replace(",", "   ").replace("/", "   ");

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


        this.vorschauTabelleGrid.api.showLoadingOverlay();
        //  this.refresh_button_disable = true;

        this.column_sql_filter = sql_where_filter;
        this.ignore_filter_sql = true;
        this.refreshVorschau();

        return;
      }, 1000);

    });
  }


  onresize(gridApi, gridColumnApi, columnsDef) {
    // if (columnsDef.length > 0) {
    if (gridApi.getColumnDefs().length < 12) {

      setTimeout(() => {
        gridApi.sizeColumnsToFit();
      }, 12);
    }
  }


  openVorschau() {
    this.vorschauTabelleGrid.api.setFilterModel(null);
    this.refreshVorschau();
  }

}


function euCellRenderer(params) {

  if (params.value == '0001-01-01') {
    return "-";
  }
  return moment(params.value).format('DD.MM.YYYY');
}

