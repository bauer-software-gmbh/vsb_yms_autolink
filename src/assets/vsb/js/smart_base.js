/*
 * VSB JS Library 3.0
 * Copyright(c) 2006-2020.  
 * info@vsb-soft.de
 * 
 * http://www.vsb-soft.de
 *
 * @name smart_base.js
 * @autor Lara
 * @e-mail lara@vsb-soft.de
 */


//__________________________________________________________________________________________________________________	

var instanceMark = new Mark(".context-mark");

var instanceMark_options = {
		  separateWordSearch: true, 
	    		diacritics:true,
	    		debug:true
	    		};
var mark = function() {

    // Read the keyword
    var keyword = $("#serarchforallpage_id").val();

  //  alert(3)
    // Determine selected options

//    $("input[name='opt[]']").each(function() {
//      options[$(this).val()] = $(this).is(":checked");
//    });

    // Remove previous marked elements and mark
    // the new keyword inside the context
   // console.log(instanceMark.html())
    
    instanceMark.unmark({
      done: function() {
        instanceMark.mark(keyword, instanceMark_options);
      }
    });
  };
/*   var instance = new Mark(".context");
  instance.mark("Firma"); */

  $("#serarchforallpage_id").on("input", mark);
 // $("input[type='checkbox']").on("change", mark);


//__________________________________________________________________________________________________________________




vsb.init = function(package_, program, key_) {
	

	
	vsb.fenster.package_ = package_;
	vsb.fenster.program = program;

	// alert(vsb.fenster.package_);

	if (key_ == "null") {
		vsb.fenster.key_ = "";
		// alert(345366);
	} else
		vsb.fenster.key_ = key_;
	executeProgram("navegation_first");
	// alert(vsb.fenster.key_)

	document.oncontextmenu = function() {
		return false;
	};
	window.onresize = function() {
//		Resize();
	};

//	vsb.window
//			.set_onbeforeunload(
//					vsb.s.system.CONTEXTPATH
//							+ '/de/vsb/baseweb/beans/position/PositionSpeichern.vsb4?m=SteuerungBenutzerParam_DB',
//					program);



	document.body.onclick = function() {

		tr_context_menue_destroy();
		// ContextMenu_style.display = "none";
	};

	vsb.SelectedTableArray = [];
	vsb.SelectedTable_TrObject_Array = [];

	$(document).tooltip({
		show : {
			effect : 'slideDown'
		},
		// track: true,
		open : function(event, ui) {
			window.setTimeout(function() {
				$(ui.tooltip).hide('explode');
			}, 5000);
		}
	});

	
	
		
	
};





function init00() {
	// nicht loeschen, einige Programme sollen die funktion ueberschreiben.
}

function executeProgram(aktion) {

	new vsb.Ajax(
			vsb.fenster.package_ + vsb.fenster.program + "-eingang-Proz_01-"
					+ vsb.fenster.view_kopf_bereich + "-.vsb3",
			null,
			function(text, req) {
				var alert_ = req.getResponseHeader("alert");
				if (alert_ != null && alert_.length != 0)
					window.close();

				$("#Container00").html(text);
				init00(text);
				executeDinamTabelle(aktion);
				// vsb.fenster.title = document.getElementById("smartHauptTitleId"
				// + vsb.fenster.program).innerText;
				vsb.fenster.title = $("#smartHauptTitleId").text();
				document.title = vsb.fenster.title +" - VSB ©";
 
			});
}
function Resize() {

	window.clearTimeout(vsb.InputPositionneAktualisieren);
	vsb.InputPositionneAktualisieren = window.setTimeout(
			"InputPositionneAktualisieren()", 300);
}

function executeDinamTabelle_00(aktion, aktuell_position, fetch_rows_only,
		WFelder, WValue) {
	document.getElementById("wartenBilder").style.display = "inline";

	var DinamT_Obj = document.getElementById("HTable" + vsb.fenster.program);

	new vsb.Ajax(vsb.fenster.package_ + vsb.fenster.program + "-eingang-"
			+ aktion + "-" + vsb.fenster.view_tabelle_bereich + "-.vsb3", {
		fetch_rows_only : fetch_rows_only,
		aktuell_position : aktuell_position,
		WFelder : WFelder,
		WValue : WValue,
		WFelderAlle : DinamT_Obj.getAttribute("_indexes"),
		key_ : vsb.fenster.key_,
		multi_keys : opener == null ? "" : opener.vsb.SelectedTableArray
	}, function(data, req) {

		executeDinamTabelle_02(data, req, DinamT_Obj);
		InputPositionneAktualisieren(true);

		if (aktion.startsWith('navegation_excel_export')) {
			window.location.href = vsb.s.system.CONTEXTPATH
					+ "/resource/smart_excel_" + vsb.fenster.program
					+ ".xls?accept-language=de&nocache="
					+ (new Date()).getTime();
			return;
		}
		aktuell_position = parseInt(aktuell_position);
		fetch_rows_only = parseInt(fetch_rows_only);
		document.getElementById("wartenBilder").style.display = "none";

		// console.info("current position: " + aktuell_position + " | fetch
		// rows: " + fetch_rows_only + " | table rows: " +
		// DinamT_Obj.rows.length);

//26.02.1018			
//		if (fetch_rows_only > DinamT_Obj.rows.length) {
//			reset_SeiteInfo_ergebnisses(1, 1, DinamT_Obj.rows.length);
//		} else {
//			executeDinamTabelleErgebnisse(aktion, req.getResponseHeader("obj"),
//					aktuell_position, fetch_rows_only);
//		}
		executeDinamTabelleErgebnisse(aktion, req.getResponseHeader("obj"),
				aktuell_position, fetch_rows_only);
		
		

	});

	deleteRow(DinamT_Obj);
	reset_SeiteInfo_ergebnisses(0, 0, 0);
}

function reset_SeiteInfo_ergebnisses(seitenr, seite_total, ergebnisses_nummer) {
	// document.getElementById("SeiteInfo" + vsb.fenster.program).innerText =
	// K.Seite
	// + " " + seitenr + " " + K.von + " " + seite_total;
	// document.getElementById("Ergebnisses" + vsb.fenster.program).innerText =
	// ergebnisses_nummer;
	$("#SeiteInfo" + vsb.fenster.program).text(
			vsb.K.Seite + " " + seitenr + " " + vsb.K.von + " " + seite_total);
	$("#Ergebnisses" + vsb.fenster.program).text(ergebnisses_nummer);

}

function deleteRow(DinamT_Obj) {

	var bisEnde = DinamT_Obj.rows.length;
	for (var iTEST = 0; iTEST < bisEnde; iTEST++) {
		DinamT_Obj.deleteRow(0);
	}

}

function executeDinamTabelle_02(data, req, DinamT_Obj) {
	var nr_ZUSAETLICHEDATEN = parseInt(req
			.getResponseHeader("nr_ZUSAETLICHEDATEN"));
	var SPLIT5 = "\x05";
	var Dat = data.split("\x04");
	var len = Dat.length;

	if (len < 2) {
		// alert("code 4444444444");
		return;
	}

	// alert(nr_ZUSAETLICHEDATEN)

	var internArrayLen = Dat[1].split(SPLIT5).length - nr_ZUSAETLICHEDATEN;
	var tr;
	var td;
	var AktSatz;
	var SelectedTableArray = vsb.SelectedTableArray;
	var isSelected;
	var key_;

	deleteRow(DinamT_Obj);

	// alert(data)

	for (var u = 1; u < len; u++) {
		AktSatz = Dat[u].split(SPLIT5);
		key_ = AktSatz[0];
		tr = document.createElement("tr");
		for (var i = 0; i < SelectedTableArray.length; i++) {
			if (SelectedTableArray[i] == key_) {
				tr.className = u % 2 == 0 ? "odd row_selected"
						: "even row_selected";
				isSelected = true;
				break;
			}
		}

		if (!isSelected) {
			tr.className = u % 2 == 0 ? "even" : "odd";
		} else {
			isSelected = false;
		}
		tr.onmouseover = function(event) {
			vsb.table.Akt_TRs(this);
		};
		tr.setAttribute("key_", key_);

		// alert(internArrayLen)

		for (var i = 1; i < internArrayLen - 1; i++) {
			td = document.createElement("td");
			td.innerHTML = AktSatz[i];
			tr.appendChild(td);
		}
		DinamT_Obj.appendChild(tr);
		// alert(DinamT_Obj.innerHTML);

	}
}

function executeDinamTabelleErgebnisse(aktion, obj, aktuell_position,
		fetch_rows_only) {

	new vsb.Ajax(vsb.fenster.package_ + vsb.fenster.program
			+ "-eingang-ergebnisse--.vsb3", {
		obj : obj,
		fetch_rows_only : fetch_rows_only,
		aktuell_position : aktuell_position,
		aktion : aktion
	}, function(data, req) {

		var resultObj = eval(data);

		reset_SeiteInfo_ergebnisses(resultObj[0], resultObj[1], resultObj[2]);

		// document.getElementById("SeiteInfo" + vsb.fenster.program).innerText
		// = vsb.K.Seite
		// + " "
		// + resultObj[0]
		// + " "
		// + vsb.K.von
		// + " "
		// + resultObj[1];
		// document.getElementById("Ergebnisses" +
		// vsb.fenster.program).innerText = resultObj[2];
		if (vsb.s.system.echtzeitfunction != null
				&& vsb.s.system.echtzeitfunction != "null") {

			eval(vsb.s.system.echtzeitfunction + "();");
		}

		return true;
	});
}

function executeFilter() {
	window.clearTimeout(vsb.AktObj);
	vsb.AktObj = window.setTimeout(
			"executeDinamTabelle('navegation_aktualisieren');", 900);
};

function executeDinamTabelle(aktion, thisObj) {

	var FetchSize = document.getElementById("FetchSize" + vsb.fenster.program);
	FetchSize = FetchSize.options[FetchSize.selectedIndex].innerHTML;
	var aktuell_position = document.getElementById("HTable"
			+ vsb.fenster.program);

	try {

		aktuell_position = $(aktuell_position.firstChild.firstChild).text();
		// aktuell_position = aktuell_position.firstChild.firstChild.innerText;

		if (isNaN(parseInt(aktuell_position)))
			aktuell_position = 1;

	} catch (e) {

		aktuell_position = 1;
	}

	var WValue = "";
	var WFelder = "";
	var filter = document.getElementsByName(vsb.fenster.program);
	var filterLen = filter.length;

	for (var i = 0; i < filterLen; i++) {

		if (filter[i].value == null || filter[i].value.length == 0)
			continue;
		WValue += filter[i].value + " \x01";
		WFelder += filter[i].alt + "\x01";
	}
	executeDinamTabelle_00(aktion, aktuell_position, FetchSize, WFelder, WValue);
	// alert(this)

	if (thisObj != null)
		vsb.effect.animate_standard_01(thisObj, "green");
	// alert()

}

function setColumsStyle(index, Table) {

	for (var i = 0; i < Table.rows.length; i++) {
		Table.rows[i].childNodes[index].style.textAlign = "right";
	}
};

function InputPositionneAktualisieren() {

	try {
		var tmp, wi;
		var DinamT = document.getElementById("HTable" + vsb.fenster.program);

		var header = DinamT.previousSibling;

		// alert(header.nodeName);
		var tr = header.firstChild;
		var cells = tr.cells;
		for (var i = 1; i < cells.length; i++) {
			tmp = cells[i];
			// wi = tmp.clientWidth;

			tmp.lastChild.style.width = (tmp.clientWidth - 5) + "px";

		}
	} catch (e) {
		// alert(e.message)
	}

	/*
	 * 
	 * 
	 * 
	 * 
	 * 
	 * 
	 * 
	 * return;
	 * 
	 * 
	 * var tmp; var aktuell_position = document.getElementById("HTable" +
	 * vsb.fenster.program); var dBody;
	 * 
	 * try { dBody = aktuell_position.firstChild.firstChild; if (dBody == null)
	 * return; } catch (e) { return; }
	 * 
	 * var dBodyLen = dBody.rows.length; if (dBodyLen == 0) return;
	 * 
	 * var dBodyZweiteTR = dBody.firstChild;
	 * 
	 * var HTable = document.getElementById("HTable" + vsb.fenster.program); //
	 * HTable.style.width = "auto"; var KopfTR = HTable.firstChild; var h =
	 * KopfTR.childNodes[1]; var d = dBodyZweiteTR.firstChild; var KopfTRLen =
	 * dBodyZweiteTR.cells.length; var AEPL = $(d).position().left; AEPL +=
	 * d.clientWidth; var i; var aktuellTD;
	 * 
	 * if (SetColumsAlign){ SetColumsAlign = true; setColumsStyle(0, dBody); }
	 * else SetColumsAlign = false; for (i = 1; i < KopfTRLen - 2; i++) { h =
	 * KopfTR.childNodes[i]; d = dBodyZweiteTR.childNodes[i]; aktuellTD =
	 * h.firstChild;
	 * 
	 * 
	 * if (SetColumsAlign){ tmp = aktuellTD.lastChild.typ; if (tmp == "I" || tmp ==
	 * "O" ) setColumsStyle(i, dBody); }
	 * 
	 * 
	 * aktuellTD.style.left = AEPL; aktuellTD.style.width = d.clientWidth; //
	 * aktuellTD.childNodes[2].style.width = d.clientWidth-1 +"px"; AEPL +=
	 * d.clientWidth + 1; aktuellTD.style.overflow = "hidden"; } for (i; i <
	 * KopfTRLen; i++) { h = KopfTR.childNodes[i]; d =
	 * dBodyZweiteTR.childNodes[i]; aktuellTD = h.firstChild;
	 * 
	 * if (SetColumsAlign){ tmp = aktuellTD.lastChild.typ; if (tmp == "I" || tmp ==
	 * "O" ) setColumsStyle(i, dBody); }
	 * 
	 * 
	 * aktuellTD.style.left = AEPL; aktuellTD.style.width = d.clientWidth; //
	 * aktuellTD.childNodes[2].style.width = d.clientWidth + 2+"px"; // AEPL +=
	 * d.clientWidth + 1; AEPL += d.clientWidth + 1; aktuellTD.style.overflow =
	 * "hidden"; } // var HFiel =
	 * document.getElementById("HFiel"+vsb.fenster.program); //
	 * HFiel.style.width = //
	 * document.documentElement.clientWidth+document.documentElement.scrollLeft; //
	 * document.documentElement.offsetWidth
	 */
};

// function CMP(thisEvent) {
// var pos = getPositionenBrowser();
// var clientWidth = pos.clientWidth;
// var scrollLeft = pos.scrollLeft;
// var scrollTop = pos.scrollTop;
// var ContextMenu = document.getElementById("ContextMenu");
// ContextMenu.innerHTML = "";
// alert("asa"+thisEvent.clientY )
//
// ContextMenu.style.top = thisEvent.clientY + scrollTop - 2;
// var posiLeft = clientWidth - thisEvent.clientX;
// if (posiLeft < 200) {
// ContextMenu.style.left = thisEvent.clientX + scrollLeft - 200;
// } else {
// ContextMenu.style.left = thisEvent.clientX + scrollLeft;
// }
// ContextMenu.style.display = "inline";
// return ContextMenu;
// }

vsb.table.Akt_CMLinks = function(event, thisObj) {

	var buttonNr = event.button;
	if (buttonNr != 2) {
		setSelectedTableMitTrsAktivInaktiv(vsb.Aktion);
		return;
	}
	var clientX = event.clientX;
	var clientY = event.clientY;
	var tmp = vsb.cache.vsb_table_Akt_CMLinks_HTML;

	if (tmp != null) {
		tr_context_menue_erstellung(tmp, thisObj, clientX, clientY);
		return;
	}
	Aktion_00(
			"eingang_ContextMenueAktion",
			"Proz_01",
			vsb.fenster.view_iWrite,
			{},
			function(data, req) {
				
		//		alert(data)
				
				if (buttonNr != 2) {
					vsb.cache.vsb_table_Akt_CMLinkeTaste_Aktion(vsb.Aktion);
					return;
				}
				tr_context_menue_erstellung(data, thisObj, clientX, clientY);
				vsb.cache.vsb_table_Akt_CMLinks_HTML = data;
				
				
				
				return;
				
				alert(342342424);
				
	
				if (data.charAt(0) != "[") {
					tr_context_menue_erstellung(data, thisObj, clientX, clientY);
					vsb.cache.vsb_table_Akt_CMLinks_HTML = data;
					return;
				}
	
				var neuOptionenArray = eval(data);
				var tmp;
				var param2;
				var sb = "";
				for (var i = 0; i < neuOptionenArray.length; i++) {
					tmp = neuOptionenArray[i];
					param2 = tmp[2];

					if (param2.length >= 9
							&& param2.substring(0, 9) == "Trennung_") {
						param2 = param2.substring(9);
						sb += "<li><hr /></li>";
					}
					sb += "<li><div onclick='vsb.table.Akt_CMLinks_execute(vsb.Aktion, \""
							+ tmp[1]
							+ "\", \""
							+ param2
							+ "\", \""
							+ tmp[0]
							+ "\")' ><img src='/vsbsmart_dienste/img/aktion/"
							+ tmp[1]
							+ ".png' onerror='this.src=\"/vsbsmart_dienste/img/aktion/Neu.png\"' style='width:16px; heigth:16px'  /> "
							+ tmp[0] + "</div></li>";
				}
				
	
				if (0 < neuOptionenArray.length) {
					if (vsb.cache.vsb_table_Akt_CMLinkeTaste_Aktion == null) {

						vsb.cache.vsb_table_Akt_CMLinkeTaste_Aktion = function(
								thisObj) {
							// alert(55555);
							vsb.table.Akt_CMLinks_execute(vsb.Aktion,
									neuOptionenArray[0][1],
									neuOptionenArray[0][2],
									neuOptionenArray[0][3]);
						};
					}
				}
				if (buttonNr != 2) {
					vsb.cache.vsb_table_Akt_CMLinkeTaste_Aktion(vsb.Aktion);
					return;
				}
				tr_context_menue_erstellung(sb, thisObj, clientX, clientY);
				vsb.cache.vsb_table_Akt_CMLinks_HTML = sb;
			});
};

vsb.table.Akt_CMLinks_execute = function(thisObj, aktion, _package, konstant, thisElement) {

	// alert(thisObj + " " + aktion + " " + _package + " " + konstant);
	if (aktion == "Abbrechen")
		return;
	if (aktion.substring(0, 7) == "dialog_") {
		if (aktion == "dialog_Loeschen") {

			var bottonObj = {};
			bottonObj[vsb.K.Loeschen] = function() {
				var DinamT_Obj = document.getElementById("HTable"
						+ vsb.fenster.program);
				Aktion_(
						"dialog_Loeschen",
						"",
						{
							values : vsb.cache.dialog_modal_bestaetigung_id$Dia04_value,
							WFelderAlle : DinamT_Obj.getAttribute("_indexes")
						}, vsb.table.Akt_CMLinks_execute_dialog_Loeschen02);

				$("#Dia04").dialog("close");
			};
			bottonObj[vsb.K.Abbrechen] = function() {
				$("#Dia04").dialog("close");
			}

			var sin = vsb.K.DieserDatensatzwirddauerhaftgeloeschtundkoennennichtwiederhergestelltwerden;
			var plu = vsb.K.DieseDatensätzewerdendauerhaftgelöschtundkönnennichtwiederhergestelltwerden;

			dialog_modal_bestaetigung_id$Dia04(thisObj, vsb.K.Loeschen, sin,
					plu, bottonObj);

			return;
			// vsb.table.Akt_CMLinks_execute_dialog_Loeschen(thisObj);
		}

		vsb.table.Akt_CMLinks_execute.AktuellObj = thisObj;

		var DinamT_Obj = document
				.getElementById("HTable" + vsb.fenster.program);
		var values = thisObj.getAttribute("key_");
		if (values == null)
			values = getValuesKey_(thisObj);

		Aktion_(aktion, vsb.fenster.view_programdialog, {
			values : values,
			multi_keys : vsb.SelectedTableArray.join(vsb.s.StrTools.SPLIT1),
			WFelderAlle : DinamT_Obj.getAttribute("_indexes")
		}, function(data, req) {

			// document.getElementById("DBG").innerText = data;
			var dialogObj = vsb.dom.createDialog("Dia03", data,
					vsb.fenster.title, 1300, 700, null, true);

			// dialogObj.bind('mousedown', false);

			AktionenMitDialog_03(dialogObj);

		});
		return;
	} else if (aktion.substring(0, 10) == "javascript") {

//		alert(3)
//		aktion = aktion.substring(2);


		
		if (_package)
			if (_package != "")
		eval(_package + "(thisObj, aktion, _package, konstant)");
		
//		vsb.table.Akt_CMLinks_execute_C_(thisObj, aktion, _package, konstant);
	} else {

		akt_cmlinks_execute02(thisObj, aktion, konstant)
	}
};

function akt_cmlinks_execute02(thisObj, aktion, konstant) {

	var DinamischeKontrol = document.getElementById("DinamischeKontrol");
	var param = "";
	if (DinamischeKontrol) {
		DinamischeKontrol = DinamischeKontrol.firstChild;
		if (DinamischeKontrol) {
			if (DinamischeKontrol.nodeName == "FORM") {
				param = $(DinamischeKontrol).serialize()
			}
		}
	}
	// var title = document.getElementById("smartHauptTitleId" +
	// vsb.fenster.program).innerText;
	var title = $("#smartHauptTitleId").text();

	var bottonObj = {};
	bottonObj[konstant] = function() {
		// alert(3)
		if (param == "") {
			param = $("#form_cmlinks_execute03").serialize();
		} else {
			param += "&" + $("#form_cmlinks_execute03").serialize();
		}
		// alert(param)
		var ajax = $.post(vsb.fenster.package_ + vsb.fenster.program
				+ "-eingang_context_menue_execute" + "-" + aktion + "--.vsb3?"
				+ param, {
			key_ : thisObj.getAttribute("key_"),
			multi_keys : vsb.SelectedTableArray.join(vsb.s.StrTools.SPLIT1)
		}, function(data, status) {

			var AlertCode = ajax.getResponseHeader("alert");
			if (AlertCode == null || AlertCode == "") {

				// if (aktion == "Loeschen") {
				executeDinamTabelle('navegation_aktualisieren');
				// }
			} else {

				alert(ajax.getResponseHeader("alertMeldung"));
			}
		});

		$("#Dia04").dialog("close");
	};

	bottonObj[vsb.K.Abbrechen] = function() {
		$("#Dia04").dialog("close");
	};

	$.post(vsb.fenster.package_ + vsb.fenster.program
			+ "-eingang_context_menue_execute" + "-get_dialog_html_" + aktion
			+ "--.vsb3?" + param, {
		key_ : thisObj.getAttribute("key_"),
		multi_keys : vsb.SelectedTableArray.join(vsb.s.StrTools.SPLIT1)
	}, function(data, status) {
		var parma_anzeigen = param;
		if (parma_anzeigen != "")
			parma_anzeigen = "\"" + parma_anzeigen + "\". ";

		title = title + " (" + konstant + ")";

		var beschreibung = title + "<br />" + data + parma_anzeigen;
		dialog_modal_bestaetigung_id$Dia04(thisObj, title, beschreibung,
				beschreibung, bottonObj);

	});

	// var parma_anzeigen = param;
	// if (parma_anzeigen != "")
	// parma_anzeigen = "\"" + parma_anzeigen + "\". ";
	//
	// title = title + " (" + konstant + ")";
	//
	// var beschreibung = title + "<br />" + parma_anzeigen;
	// dialog_modal_bestaetigung_id$Dia04(thisObj, title, beschreibung,
	// beschreibung, bottonObj);

}

// vsb.table.Akt_CMLinks_execute_dialog_Loeschen
// vsb.K.DieserDatensatzwirddauerhaftgeloeschtundkoennennichtwiederhergestelltwerden
// vsb.K.DieseDatensätzewerdendauerhaftgelöschtundkönnennichtwiederhergestelltwerden

function dialog_modal_bestaetigung_id$Dia04(thisObj, title,
		beschreibung_singular, beschreibung_plural, buttonsObj) {
	var SelectedTableArray = vsb.SelectedTableArray;

	var html;
	var values;
	if ($.inArray(thisObj.getAttribute("key_"), SelectedTableArray) == -1) {

		html = '<p><span class="ui-icon ui-icon-alert" style="float:left; margin:0 7px 20px 0;"></span>'
				+ beschreibung_singular
				+ '<br />Key: '
				+ thisObj.getAttribute("key_").split(vsb.s.StrTools.SPLIT3)
				+ '</p>';
		values = thisObj.getAttribute("key_");
		if (values == null)
			values = getValuesKey_(thisObj);
	} else {

		html = '<p><span class="ui-icon ui-icon-alert" style="float:left; margin:0 7px 20px 0;"></span>'
				+ vsb.K.Achtung
				+ "!!! "
				+ SelectedTableArray.length
				+ " Elementen. <br />"
				+ beschreibung_plural
				+ ' Keys: <br /> '
				+ SelectedTableArray.join("<br />").replace(/\x03/g, " - ")
				+ '</p>';
		values = SelectedTableArray.join(vsb.s.StrTools.SPLIT1);
		// if (values == null)
		// values = getValuesKey_(thisObj);

	}

	vsb.cache.dialog_modal_bestaetigung_id$Dia04_value = values;
	var createDialog = vsb.dom.createDialog_2("Dia04", html, true, {
		title : title,
		resizable : false,
		height : 250,
		width : 400,
		modal : true,
		buttons : buttonsObj

	});

};

vsb.table.Akt_CMLinks_execute_dialog_Loeschen02 = function(data, req) {
	vsb.SelectedTableArray = [];
	executeDinamTabelle('navegation_aktualisieren');
};

vsb.table.Akt_CMLinks_execute_C_ = function(thisObj, aktion, _package, konstant) {

	alert(34342);
	return ;
	
	
	// alert(JSON.stringify(aktion));

	if (_package == null) {
		alert("Problem nr 83984562. package ist null");
		return;
	} else {

		// alert(_package)
		if (_package == "javascript") {
			// alert(JSON.stringify(aktion));
			eval(aktion + "(thisObj, aktion, _package, konstant,thisElement)");
			return;
		} else {

			var values = thisObj.getAttribute("key_");
			if (values == null)
				values = getValuesKey_(thisObj);

			// var key_ = "key_=" + values;
			// var multi_keys = "&multi_keys=" + vsb.SelectedTableArray;
			//
			// vsb.dialoge.sessionbase_programFensterBase("", _package, aktion,
			// key_ + multi_keys);

			var key_ = "key_=" + values;
			vsb.dialoge.sessionbase_programFensterBase("", _package, aktion,
					key_);
		}
	}
};

function AktionenMitDialog(aktion) {
	var DinamT_Obj = document.getElementById("HTable" + vsb.fenster.program);
	var param = "WFelderAlle=" + DinamT_Obj.getAttribute("_indexes")
			+ getParameter_input("Container_" + vsb.fenster.program);
	var callback = AktionenMitDialog_02;
	Aktion_(aktion, vsb.fenster.view_programdialog, param, callback);
	if (aktion == "Loeschen") {
		callback = function(data, req) {
			executeProgram("aktuell_position");
		};

	}
};

function AktionenMitDialog_02(data, req) {

	var dialogObj = vsb.dom.createDialog("Dia03", data, vsb.fenster.title,
			1300, 700, null, true);

	AktionenMitDialog_03(dialogObj);

}

function AktionenMitDialog_03(dialogObj) {

	var inputs = dialogObj[0].getElementsByTagName("INPUT");
	var obj;
	for (var i = 0; i < inputs.length; i++) {
		obj = inputs[i];

		if (obj.getAttribute("m") != "writer_autocomplete01")
			continue;

		if (obj.style.display == "none") {
			alert("Programierer sehen Sie bitte ref:9493493 auf smart_base.js")
			continue;
		}

		new AktionenMitDialog_04(obj);
	}

}

function AktionenMitDialog_04(obj) {
	var value = obj.value;
	var data_a = obj.getAttribute("data_a");
	if (data_a) {
		if (data_a != "") {
			var array = eval(data_a);
			for (var i = 0; i < array.length; i++) {
				var item_A = array[i].split("\x02-");
				if (item_A.length > 1) {
					if (item_A[0] == value) {
						var color = value == "L" ? "red" : "green";
						AktionenMitDialog_06(obj, "<br /><label style='color:"
								+ color + "' >" + vsb.K.get(item_A[1])
								+ "</label>");
						return;
					}
				}
			}
		}

		AktionenMitDialog_06(obj,
				"<br /><label style='color:green' >***</label>");
		return;
	} else {

		if (value == "") {
			AktionenMitDialog_06(obj,
					"<br /><label style='color:green' >***</label>");
			return;
		}

	}

	var sql = obj.getAttribute("smart_sql");
	if (sql == null) {

		// alert(obj.value + " smart_sql");
		$.post(vsb.s.system.CONTEXTPATH
				+ "/de/vsb/baseweb/view/form/InputAutocomplete_Info.vsb4", {
			m : "i0010_autocomplete",
			jclass : obj.getAttribute("jclass"),
			index : obj.getAttribute("base_igrup"),
			param : obj.getAttribute("param"),
			term : obj.value
		}, function(data) {
			// alert(data + " aaa");
			new AktionenMitDialog_05(obj, data);
		});
		return;
	}
	// alert(obj.value)
	$
			.post(
					vsb.s.system.CONTEXTPATH
							+ "/de/vsb/baseweb/view/form/InputAutocomplete_spezificheLogik_1Felder_Info.vsb4",
					{
						m : obj.getAttribute("m"),
						sql : sql,
						param : obj.getAttribute("param"),
						value : obj.value
					}, function(data) {
						new AktionenMitDialog_05(obj, data);
					});

}

function AktionenMitDialog_05(obj, data) {

	var tmp_A = data.split(" " + vsb.s.StrTools.SPLIT2 + "- ");
	if (tmp_A.length > 1) {
		new AktionenMitDialog_06(obj, "<br /><label style='color:green' >"
				+ tmp_A[1] + "</label>");
	} else
		new AktionenMitDialog_06(obj, "<br /><label style='color:green' >"
				+ data + "</label>");
}

function AktionenMitDialog_06(obj, data_html) {

	// try {
	if (obj.nextSibling)
		$(obj.nextSibling).before(data_html);
	else
		alert("ERROR 35250");
	// } catch (e) {
	// alert(e.message)
	// $(obj.nextSibling).before(
	// "<label style='color:green' >" + data + "</label><br />");
	// }
}

function Aktion_(aktion, view, param, callback) {

	new vsb.Ajax(vsb.fenster.package_ + vsb.fenster.program + "-eingang-"
			+ aktion + "-" + view + "-.vsb3", param, callback);
};

function Aktion_00(methode, aktion, view, param, callback) {

	// alert(methode + " | " + aktion + " | " + view + " | " + param + " | "
	// + callback + " | ");

	new vsb.Ajax(vsb.fenster.package_ + vsb.fenster.program + "-" + methode
			+ "-" + aktion + "-" + view + "-.vsb3", param, callback);
};

// vsb.table.Akt_TRs = function(thisObj) {
// vsb.Aktion = thisObj;
// $( thisObj).on("mousedown", function(event_) {
// vsb.table.Akt_CMLinks(event_,thisObj);
// });
//	
//	
//
//
// };

vsb.table.Akt_TRs = function(thisObj) {
	vsb.Aktion = thisObj;
	// M(thisObj);
	thisObj.onmousedown = function() {
		vsb.table.Akt_CMLinks(event, thisObj);
	};

};

// function getPositionenBrowser() {
//
//
//	
//	
//	
//	
// if(window.pageXOffset !== undefined) {
//
//		  
// var x = (window.pageXOffset !== undefined)
// ? window.pageXOffset
// : (document.documentElement || document.body.parentNode ||
// document.body).scrollLeft;
//
// var y = (window.pageYOffset !== undefined)
// ? window.pageYOffset
// : (document.documentElement || document.body.parentNode ||
// document.body).scrollTop;
//		  
// return {
// clientWidth : document.documentElement.clientWidth,
// clientHeight : document.documentElement.clientHeight,
// scrollLeft : x,
// scrollTop : y
// };
//		  
// }
//	
// return {
// clientWidth : document.documentElement.clientWidth,
// clientHeight : document.documentElement.clientHeight,
// scrollLeft : document.documentElement.scrollLeft,
// scrollTop : document.documentElement.scrollTop
// };
//
//
// }

function aktionAllgemeinJS_Select(thisObj, paq) {

	var thisSelected = thisObj.options[thisObj.selectedIndex];
	var value = thisSelected.value;
	Ausf(value, paq);
	thisObj.selectedIndex = 0;
}

function Ausf(value, paq) {

	vsb.window.open(
			"sessionbase-defaultmethode--programFensterBase.jsp-.vsb_s?pr="
					+ value + "&pa=" + paq, value);
}

var init_i_d = function(thisObj) {// init_inputs_dialog
	var index = thisObj.getAttribute("p");
	init_input_autocompleteStandard(thisObj, vsb.fenster.package_
			+ vsb.fenster.program + '-eingang_all-autocomplete--.vsb3', {
		index : index
	}, function(event, ui) {
	});
	thisObj.title = thisObj.value;

};

function dialog_f_h(thisObj, indexObj) {// dialog_felder_hilfeview_standard_01

	if (thisObj.getAttribute("linkeButton") == null && event.button != 2)
		return;
	var inputsArray = null;
	var IndexObjParam;
	if (indexObj == null)
		IndexObjParam = {};
	else {
		IndexObjParam = {};

		for (var i = 0; i < indexObj.length; i++) {
			IndexObjParam[indexObj[i]] = 0;
		}
		inputsArray = dialog_get_Array_Inputs(IndexObjParam);
	}
	IndexObjParam.index = thisObj.getAttribute("p");
	IndexObjParam.value = thisObj.value;
	Aktion_00(
			"eingang_all",
			"dialog_f_h",
			vsb.fenster.view_standard_03,
			IndexObjParam,
			function(data, req) {

				// var dialogObj = vsb.dom.createDialog("dialog_f_h", data,
				// thisObj.previousSibling.innerText + " " + vsb.K.Hilfe,
				// "auto", 600);
				var dialogObj = vsb.dom.createDialog("dialog_f_h", data, $(
						thisObj.previousSibling).text()
						+ " " + vsb.K.Hilfe, "auto", 600);

				dialogObj.dialog("moveToTop");

				dialog_f_h_c = function(thisObj2, cellIndex) {// dialog_felder_hilfe_aktion

					var g = 600;
					if (inputsArray) {
						if (cellIndex == null) {
							cellIndex = 1;
						}
						;
						for (var i = 0; i < indexObj.length; i++) {
							var tmpObj = inputsArray[indexObj[i]];
							// tmpObj.value = thisObj2.childNodes[i +
							// cellIndex].innerText;
							tmpObj.value = $(thisObj2.childNodes[i + cellIndex])
									.text();
							animate(tmpObj, g, "#0B614B", "#E0F8E0");
						}
						window.setTimeout(function() {
							dialog_f_h_c_02(inputsArray, indexObj);
						}, g);
					} else {
						if (cellIndex == null) {
							cellIndex = 1;
						}
						;
						// thisObj.value =
						// thisObj2.childNodes[cellIndex].innerText;
						thisObj.value = $(thisObj2.childNodes[cellIndex])
								.text();
						vsb.effect.animate_standard_01(thisObj);
					}
					dialogObj.dialog('close');
				};

			});
}
function dialog_f_h_c_02(inputsArray, indexObj) {
	for (var i = 0; i < indexObj.length; i++) {
		var tmpObj = inputsArray[indexObj[i]];
		animate(tmpObj, 500, "black", "#fff");
	}
}

function dialog_get_Array_Inputs(indexObj) {
	var param = {};
	var ID_TABELLE_var = document.getElementById("Container_"
			+ vsb.fenster.program);
	var INPUT = ID_TABELLE_var.getElementsByTagName("INPUT");
	var hType;
	var h;
	var p;

	for (var i = 0; i < INPUT.length; i++) {
		h = INPUT[i];
		if (h == null)
			continue;
		p = h.getAttribute("p");
		if (p == null)
			continue;
		if (p in indexObj) {
			hType = h.type;
			if (hType == "text")
				param[p] = h;
			indexObj[p] = h.value;
		}
	}
	return param;
}

vsb.spaltenVerwalten = {
	// executeHauptSicht : function(Title) {
	// alert(3434342);
	// return;
	//
	// new vsb.Ajax("SpaltenVerwalten.vsb", {
	// ID : "HauptSicht"
	// }, function() {
	// var dialogObj = $("#AllgemeinWeiss");
	// if (dialogObj.dialog('isOpen') == true) {
	// dialogObj.dialog('destroy');
	// }
	// dialogObj.html(ajax.responseText);
	// dialogObj.dialog({
	// title : Title,
	// width : 1200,
	// close : function(event, ui) {
	// dialogObj.dialog('destroy');
	// }
	// });
	// });
	//
	// },
	/*
	 * executeSpeichern : function(ID, Obj) { alert(6666666); return;
	 * 
	 * var SpltObenSelect = document.getElementById(ID + Obj); var
	 * SpltObenSelectOpt = SpltObenSelect.options; var SpltObenSelectLen =
	 * SpltObenSelectOpt.length;
	 * 
	 * var param = ""; if (SpltObenSelectLen > 0) param =
	 * SpltObenSelect[0].value; for ( var i = 1; i < SpltObenSelectLen; i++) {
	 * param += "\x01" + SpltObenSelect[i].value; }
	 * 
	 * Aktion_00("S_Felderverwalten", "Speichern", "", param, function() {
	 * 
	 * }); window.setTimeout("location.reload(true);", 500); },
	 */
	executeSpeichernSortierung : function(ID, Obj) {
		var SpltObenSelect = document.getElementById(ID + Obj);
		var SpltObenSelectOpt = SpltObenSelect.options;
		var SpltObenSelectLen = SpltObenSelectOpt.length;

		var param = "";
		if (SpltObenSelectLen > 0)
			param = SpltObenSelect[0].value;
		for (var i = 1; i < SpltObenSelectLen; i++) {
			param += "," + SpltObenSelect[i].value;
		}

		Aktion_00("S_Sortierung", "Speichern", "", {
			Spalten : param
		}, null);
		window.setTimeout("location.reload(true);", 500);

	},
	executeSpltObenSelectUndSpltLinkeSelectSpeichern : function(ID, WEBTYPE,
			SpltLinkeSelect, SpltObenSelect) {

		SpltObenSelect = document.getElementById(ID + SpltObenSelect);
		var SpltObenSelectOpt = SpltObenSelect.options;
		var SpltObenSelectLen = SpltObenSelectOpt.length;

		var Spalten = "";
		if (SpltObenSelectLen > 0)
			Spalten = SpltObenSelect[0].value;
		for (var i = 1; i < SpltObenSelectLen; i++) {
			Spalten += "," + SpltObenSelect[i].value;
		}
		SpltLinkeSelect = document.getElementById(ID + SpltLinkeSelect);
		var SpltLinkeSelectOpt = SpltLinkeSelect.options;
		var SpltLinkeSelectLen = SpltLinkeSelectOpt.length;

		var LinkeLeiste = "";
		if (SpltLinkeSelectLen > 0)
			LinkeLeiste = SpltLinkeSelect[0].value;
		for (i = 1; i < SpltLinkeSelectLen; i++) {
			LinkeLeiste += "\x01" + SpltLinkeSelect[i].value;
		}

		Aktion_00("S_Felderverwalten", "Speichern", "", {
			WEBTYPE : WEBTYPE,
			LinkeLeiste : LinkeLeiste,
			Spalten : Spalten

		}, null);

		window.setTimeout("location.reload(true);", 500);

		// new vsb.Ajax("SpaltenVerwalten.vsb", {
		// ID:ID,Aktion:"Speichern",LinkeLeiste:LinkeLeiste,Spalten:Spalten},callback);

	},
	bewegenOptions : function(selectbox, Ziel) {

		var i;
		for (i = selectbox.options.length - 1; i >= 0; i--) {
			if (selectbox.options[i].selected) {

				var optn = document.createElement("OPTION");
				// optn.text = selectbox.options[i].innerText;
				optn.text = selectbox.options[i].innerHTML;
				optn.value = selectbox.options[i].value;
				Ziel.options.add(optn);

				selectbox.remove(i);

			}

		}
	}

	,
	untenOptions : function(selectbox) {
		var i;
		var text;
		var value;
		var len = selectbox.options.length - 1;
		for (i = len; i >= 0; i--) {

			if (selectbox.options[i].selected) {
				if (selectbox.options[i + 1] == null)
					break;
				// text = selectbox.options[i].innerText;
				text = selectbox.options[i].innerHTML;
				value = selectbox.options[i].value;
				// selectbox.options[i].innerText = selectbox.options[i +
				// 1].innerText;
				selectbox.options[i].innerHTML = selectbox.options[i + 1].innerHTML;
				selectbox.options[i].value = selectbox.options[i + 1].value;
				selectbox.options[i].selected = false;
				// selectbox.options[i + 1].innerText = text;
				selectbox.options[i + 1].innerHTML = text;
				selectbox.options[i + 1].value = value;
				selectbox.options[i + 1].selected = true;
			}
		}
	},
	obenOptions : function(selectbox) {

		var i;
		var text;
		var value;
		var len = selectbox.options.length - 1;
		for (i = 0; i <= len; i++) {

			if (selectbox.options[i].selected) {
				if (i < 1)
					break;
				// text = selectbox.options[i].innerText;
				text = selectbox.options[i].innerHTML;
				value = selectbox.options[i].value;
				// selectbox.options[i].innerText = selectbox.options[i -
				// 1].innerText;
				selectbox.options[i].innerHTML = selectbox.options[i - 1].innerHTML;
				selectbox.options[i].value = selectbox.options[i - 1].value;
				selectbox.options[i].selected = false;
				// selectbox.options[i - 1].innerText = text;
				selectbox.options[i - 1].innerHTML = text;
				selectbox.options[i - 1].value = value;
				selectbox.options[i - 1].selected = true;

			}
		}

	}
	/*
	 * , sortierungWechseln : function(selectbox, Kz){ var i; var text; var
	 * value;
	 * 
	 * var len = selectbox.options.length - 1; for (i = len; i >= 0; i--) {
	 * 
	 * if (selectbox.options[i].selected) { // text =
	 * selectbox.options[i].innerText; value = selectbox.options[i].value; //
	 * alert(value); text = selectbox.options[i].innerText; if
	 * (value.charAt(value.length-1) == '0'){
	 * 
	 * selectbox.options[i].innerText = text + Kz; selectbox.options[i].value =
	 * value.substring(0, value.length-1)+ "1";
	 * 
	 * }else{
	 * 
	 * selectbox.options[i].innerText = text.substring(0, text.length-1);
	 * selectbox.options[i].value = value.substring(0, value.length-1)+ "0"; } //
	 * alert(selectbox.options[i].value); } } }
	 */
	,
	sortierungWechseln : function(selectbox, Kz) {
		var i;
		var text;
		var value;

		var len = selectbox.options.length - 1;
		for (i = len; i >= 0; i--) {

			if (selectbox.options[i].selected) {

				// text = selectbox.options[i].innerText;
				value = selectbox.options[i].value;
				// alert(value);
				// text = selectbox.options[i].innerText;
				text = selectbox.options[i].innerHTML;

				// alert(value);
				if (value.charAt(0) != '-') {

					// selectbox.options[i].innerText = Kz + text;
					selectbox.options[i].innerHTML = Kz + text;
					selectbox.options[i].value = "-" + value;

				} else {

					// selectbox.options[i].innerText = text.substring(1);
					selectbox.options[i].innerHTML = text.substring(1);
					selectbox.options[i].value = value.substring(1);
				}
				// alert(selectbox.options[i].value);
			}
		}
	},
	executeSortierung : function(ID, Aktion, Title) {
		alert(42342424)
		var dialogObj = vsb.dialog.get("Dia02", Title, 900);
		new vsb.Ajax("SpaltenVerwalten.vsb", {
			ID : ID,
			Aktion : Aktion
		}, function(data, textStatus) {
			if ("success" != textStatus) {
				alert(textStatus);
				return false;
			}
			if (data.length == 0) {
				return false;
			}
			dialogObj.html(data);
			return false;
		}

		);
		return true;
	},
	executeStandard : function(ID, WEBTYPE) {
		Aktion_00("S_Felderverwalten", "Standard", "", {
			WEBTYPE : WEBTYPE
		}, null);
		window.setTimeout("location.reload(true);", 500);

	}

	,
	executeStandardSortierung : function(ID) {
		Aktion_00("S_Sortierung", "Standard", "", null, null);
		window.setTimeout("location.reload(true);", 500);
		/*
		 * new vsb.Ajax("SpaltenVerwalten.vsb", {
		 * ID:ID,Aktion:"StandardSortieren"},function (){ window.location.href =
		 * "dispo.jsp"; });
		 */
	}

};


vsb.SelectAktionServer = function(thisObj) {

	alert(442424234);
	return;
	
	var index = thisObj.selectedIndex;
	if (index < 1) {
		thisObj.selectedIndex = 0;
		return false;
	}

	var tmp;
	tmp = thisObj.options[index];
	var value = tmp.value;
	if (value == "") {
		thisObj.selectedIndex = 0;
		return false;
	}
	if (value.charAt(0) == "S") {// Server

		var view;
		// alert(value.startsWith("S_javascript:"));
		if (value.startsWith("S_javascript:")) {
			eval(value.substring(13));
			return;

		} else if (value == "S_Felderverwalten"
				|| value == "S_Felderverwalten_Dialog"
				|| value == "S_Sortierung") {
			var TYPE_1_INDEX_TABELLE = 1;
			var TYPE_3_INDEX_ORDER_BY = 3;
			var TYPE_7_INDEX_DIALOG = 7;

			var title, width, WEBTYPE;
			if (value == "S_Felderverwalten") {
				title = vsb.K.Spaltenverwalten;
				width = 1200;
				view = vsb.fenster.view_spaltenVerwalten;
				WEBTYPE = TYPE_1_INDEX_TABELLE;
			} else if (value == "S_Felderverwalten_Dialog") {
				value = "S_Felderverwalten";
				title = vsb.K.Dialog + ": " + vsb.K.Felderverwalten;
				width = 1200;
				view = vsb.fenster.view_spaltenVerwalten;
				WEBTYPE = TYPE_7_INDEX_DIALOG;
			} else {
				title = vsb.K.Sortierung;
				width = 1000;
				view = vsb.fenster.view_spaltenOrderByVerwalten;
				WEBTYPE = TYPE_3_INDEX_ORDER_BY;
			}
			Aktion_00(value, value, view, {
				tabelle : vsb.fenster.program,
				WEBTYPE : WEBTYPE
			}, function(data, req) {

				var dialogObj = vsb.dom.createDialog("Dia01", data, title,
						width);
				// dialogObj.bind('mousedown', false);

			});
			thisObj.selectedIndex = 0;

		} else {

			thisObj.selectedIndex = 0;

			Aktion_00(
					"eingang_SelectAktion",
					value,
					vsb.fenster.view_iWrite,
					{},
					function(data, ajax) {
						var AlertCode = ajax.getResponseHeader("alert");
						if (AlertCode == null || AlertCode == "") {
							if (value.indexOf("Neu") != -1) {

								executeDinamTabelle('navegation_aktualisieren');
							}
						}
					});

			return;

		}

	} else if (value.charAt(0) == "C") {

		var valueArray = value.split(vsb.s.StrTools.SPLIT2);
		// alert(valueArray)
		var valueArray_2 = valueArray[2];
		if (valueArray_2 == "javascript") {
			eval(valueArray[3]);
			thisObj.selectedIndex = 0;
			return;
		} else {
			vsb.table.Akt_CMLinks_execute({
				getAttribute : function() {
					return valueArray[3];
				}
			}, valueArray_2);
			thisObj.selectedIndex = 0;
		}
		// }

	} else {

		thisObj.selectedIndex = 1;
		alert("ERROR : 2359025902");

	}

};

vsb.ZustandVerwaltung = function(thisObj) {

	vsb.ZustandVerwaltung.thisObj = thisObj;

	var index = thisObj.selectedIndex;

	if (index < 1) {
		thisObj.selectedIndex = 0;
		return false;
	}

	var option = thisObj.options[index];
	var value = option.value;
	var text = option.text;
	var zustandverwalten_nr = thisObj.getAttribute('zustandverwalten_nr');
	// if (value == "") {
	// thisObj.selectedIndex = 0;
	// return false;
	// }
	thisObj.selectedIndex = 0;

	if (index == 1) {

		var title;

		if (zustandverwalten_nr == 5)
			title = vsb.K.Neu + " " + vsb.K.Zusammenstellung + " "
					+ vsb.fenster.title + " (" + vsb.K.Dialog + ")";
		else
			title = vsb.K.Neu + " " + vsb.K.Zusammenstellung + " "
					+ vsb.fenster.title;

		var data = "<div style='text-align:center; display: inline;white-space: nowrap;'><fieldset > <legend  >"
				+ vsb.K.Name
				+ "</legend> <input type='text' maxlength='200' value='"
				+ vsb.date.get_datum_zeit_jetzt()
				+ "' /><input onclick='vsb.ZustandVerwaltung.Speichern(this,{zustandverwalten_nr:"
				+ zustandverwalten_nr
				+ "})' type='button'  value='"
				+ vsb.K.Speichern + "' /></fieldset></div>";

		var dialogObj = vsb.dom.createDialog("Dia01", data, title, 400, null,
				null);
		// dialogObj.bind('mousedown', false);

		return;

		Aktion_00("eingang_Zustandverwalten", "", vsb.fenster.view_standard_02,
				{
					value : value,
					text : text,
					zustandverwalten_nr : zustandverwalten_nr
				}, function(data, req) {
					var dialogObj = vsb.dom.createDialog("Dia01", data, title,
							300, null, null);
					// dialogObj.bind('mousedown', false);
				});
		return;
	} else if (index == 2) {
		var options = thisObj.options;
		if (thisObj.getAttribute("ErsteOptions") == null) {
			thisObj.setAttribute("ErsteOptions", options[0].text);
		}

		var option2 = options[2];
		var color;
		if (options[0].text != thisObj.getAttribute("ErsteOptions")) {
			color = "black";
			option2.text = vsb.K.Loeschen;
			options[0].text = thisObj.getAttribute("ErsteOptions");
			options[0].style.color = color;
			for (var i = 3; i < options.length; i++) {
				options[i].style.color = color;
			}

		} else {
			color = "red";
			option2.text = thisObj.getAttribute("ErsteOptions");
			options[0].text = thisObj.getAttribute("ErsteOptions") + " ("
					+ vsb.K.Loeschen + ")";
			options[0].style.color = color;

			for (var i = 4; i < options.length; i++) {

				if (options[i].value.length == 0)
					options[i].style.color = color;
				else
					break;
			}
		}

	} else {

		var options = thisObj.options;
		var color = options[index].style.color;
		if (color == "red") {

			Aktion_00("eingang_Zustandverwalten", "Loeschen", "", {
				value : text,
				zustandverwalten_nr : zustandverwalten_nr
			}, function(data, req) {

				if (data != "1") {
					alert(data);
					return;
				}
				options[index] = null;

			});
			return;
		}

		vsb.ZustandVerwaltung.execute_eingang({
			value : value + '\x01' + text,
			zustandverwalten_nr : zustandverwalten_nr
		});
		// Aktion_00("eingang_Zustandverwalten", "Setzen", "", {
		// value : value
		// }, function(data, req) {
		//
		// if (data != "1") {
		// alert(data);
		// return;
		// }
		// executeProgram("navegation_first");
		//
		// });

	}

};

vsb.ZustandVerwaltung.execute_eingang = function(paramObj) {
	// alert(value)
	Aktion_00("eingang_Zustandverwalten", "Setzen", "", paramObj, function(
			data, req) {

		if (data != "1") {
			alert(data);
			return;
		}
		if (paramObj.zustandverwalten_nr == 5) {
			window.setTimeout(function() {
				vsb.table.Akt_CMLinks_execute(
						vsb.table.Akt_CMLinks_execute.AktuellObj,
						"dialog_Anzeigen", "", "Anzeigen");
			}, 1500);
			executeProgram("navegation_first");
		} else
			executeProgram("navegation_first");

	});

};

vsb.ZustandVerwaltung.Speichern = function(thisObj, ObjParam) {

	var value = thisObj.previousSibling.value;

	var filter = document.getElementsByName(vsb.fenster.program);
	var filterLen = filter.length;
	var tmp;

	var WValue = "0\x01";
	var WFelder = "0\x01";

	for (var i = 0; i < filterLen; i++) {
		tmp = filter[i].value;
		if (tmp == null || tmp.length == 0)
			WValue += " \x01";
		else
			WValue += tmp + "\x01";
		WFelder += filter[i].alt + "\x01";
	}

	ObjParam.WValue = WValue;
	ObjParam.value = value;
	ObjParam.WFelder = WFelder;

	Aktion_00("eingang_Zustandverwalten", "Speichern", "", ObjParam, function(
			data, req) {

		$("#Dia01").dialog('close');
		if (data != "1") {
			alert(data);
			return;
		}
		var oOption = document.createElement('OPTION');
		var thisSelect = vsb.ZustandVerwaltung.thisObj;
		thisSelect.options.add(oOption);
		oOption.text = "____________________";
		var oOption = document.createElement('OPTION');
		thisSelect.options.add(oOption);
		oOption.text = value;
		oOption.value = "";

	});

};

vsb.dialoge.sessionbase_programFensterBase = function(package_base,
		letzte_package, program_name, param) {
	vsb.window
			.open(
					package_base
							+ "sessionbase-defaultmethode--programFensterBase.jsp-.vsb_s?pr="
							+ program_name + "&pa=" + letzte_package + "&"
							+ param,
					program_name,
					"height=0,width=0,resizable=yes,scrollbars=yes,status=yes,menubar=no,titlebar=no,toolbar=no");
};

/*
 * 
 * vsb.dialoge.Edit = function (thisObj){ var parent = thisObj.parentNode; var
 * INPUTs = parent.getElementsByTagName("INPUT"); for ( var i = 0; i <
 * INPUTs.length; i++) { INPUTs[i].disabled = false; } };
 */

vsb.table.inputKopf = function(thisObj) {
	if (event.button != 2)
		return;
	var index = thisObj.alt;
	var WValue = "";
	var WFelder = "";
	var filter = document.getElementsByName(thisObj.name);
	var filterLen = filter.length;
	for (var i = 0; i < filterLen; i++) {
		if (filter[i].value == null || filter[i].value.length == 0)
			continue;
		WValue += filter[i].value + " \x01";
		WFelder += filter[i].alt + "\x01";
	}
	var DinamT_Obj = document.getElementById("HTable" + vsb.fenster.program);
	var paramObj = {
		index : index,
		WFelderAlle : DinamT_Obj.getAttribute("_indexes"),
		WValue : WValue,
		WFelder : WFelder
	};
	var pos = getAbsoluteElementPosition(thisObj);
	
	
	console.log(pos)
//	var dialogObj = vsb.dom
//			.createDialog(
//					"_dialog_f_h_c",
//					'<button class="btn btn-danger btn-lg"><i class="fa fa-spinner fa-spin"></i>Loading</button>',
//					vsb.K.Werte, 200, 600, [ parseInt(pos.left), parseInt(pos.top + 20) ], false);

	
	
	
//	var dialogObj = vsb.dom
//	.createDialog(
//			"_dialog_f_h_c",
//			'<button class="btn btn-danger btn-lg"><i class="fa fa-spinner fa-spin"></i>Loading</button>',
//			vsb.K.Werte, 200, 600, {    my: "left-85 top+15 ",  of: thisObj, collision: "fit" }, false);
	

	
	var dialogObj = vsb.dom.createDialog_2("Dia04", '<button class="btn btn-danger btn-lg"><i class="fa fa-spinner fa-spin"></i>Loading</button>', true, {
		title : "Statdistiken",
		resizable : true,
		height : 500,
		width : 400,
		modal : false,
		position: {    my: "left-55 top+15 ",  of: thisObj, collision: "fit" },
		buttons : {
			Cancel : function() {
				dialogObj.dialog("close");
			}
		},  create: function (event, ui) {
			   $(this).parent().children('.ui-dialog-titlebar').hide();
	    },

	});
	
	
	
	
	Aktion_00("eingang_all", "inputKopf", vsb.fenster.view_standard_03,
			paramObj, function(data, req) {

				dialogObj.html(data);
				dialog_f_h_c = function(thisObj2) {
					// thisObj.value = thisObj2.childNodes[2].innerText;
					thisObj.value = $(thisObj2.childNodes[2]).text();
					executeDinamTabelle('navegation_aktualisieren');
					dialogObj.dialog('close');
					vsb.effect.animate_standard_01(thisObj);
				};
			});

};

function dialog_f_h_onkeyup(thisObj, ID, indexObj) {
	window.clearTimeout(vsb.AktObj);
	vsb.AktObj = window.setTimeout(function() {
		dialog_f_h_onkeyup_02(thisObj, ID, indexObj);
	}, 900);
};
function dialog_f_h_onkeyup_02(thisObj, ID, indexObj) {// dialog_felder_hilfe

	var Autovervollstaendigung = document
			.getElementById("Autovervollstaendigung");
	if (Autovervollstaendigung != null && !Autovervollstaendigung.checked)
		return;

	var inputsArray = null;
	var IndexObjParam;
	if (indexObj == null)
		IndexObjParam = {};
	else {
		IndexObjParam = {};
		for (var i = 0; i < indexObj.length; i++) {
			IndexObjParam[indexObj[i]] = 0;
		}
		inputsArray = dialog_get_Array_Inputs(IndexObjParam);
	}
	IndexObjParam.ID = ID;
	IndexObjParam.index = thisObj.getAttribute("p");
	var value = thisObj.value;
	IndexObjParam.value = value;
	Aktion_00("eingang_all", "dialog_f_h", vsb.fenster.view_iWrite,
			IndexObjParam, function(data) {
				data = eval(data);
				var g = 500;
				if (data.length != 0) {
					try {
						for (var i = 0; i < indexObj.length; i++) {
							var tmpObj = inputsArray[indexObj[i]];
							tmpObj.value = data[i];
							animate(tmpObj, g, "#0B614B", "#E0F8E0");
						}
						window.setTimeout(function() {
							dialog_f_h_c_02(inputsArray, indexObj);
						}, g);
						vsb.effect.animate_standard_01(thisObj, "green");

						vsb.dom.createSelection(thisObj, value.length,
								thisObj.value.length);
						return;
					} catch (e) {
					}
				}
				vsb.effect.animate_standard_01(thisObj, "red");
			});
}

vsb.dom.createSelection = function(field, start, end) {
	if (field.createTextRange) {
		var selRange = field.createTextRange();
		selRange.collapse(true);
		selRange.moveStart('character', start);
		selRange.moveEnd('character', end);
		selRange.select();
	} else if (field.setSelectionRange) {
		field.setSelectionRange(start, end);
	} else if (field.selectionStart) {
		field.selectionStart = start;
		field.selectionEnd = end;
	}
	field.focus();
};

vsb.dialoge.Button_Aktion_01 = function(thisObj) {

	Aktion_00("Aktion01", "Aktion", "", {
		key : vsb.Aktion.getAttribute("key_"),
		multi_keys : vsb.SelectedTableArray.join(vsb.s.StrTools.SPLIT1)
	}, function(data, req) {
		alert(data);
	});

};

function InputFocusMitTitleValue(thisObj) {
	HFocus(thisObj);
	if (thisObj.alt == '') {
		thisObj.alt = '1';
		thisObj.value = '';

	}
}
function InputBlurMitTitleValue(thisObj) {
	HNFocus(thisObj);
	if (thisObj.value == "") {
		thisObj.alt = '';
		thisObj.value = thisObj.title;

	}

}

function getValuesKey_(thisObj) {
	alert("this methode sollte ueberscreiben");
	return "";

}

function setSelectedTableMitTrsAktivInaktiv(thisObj) {

	// alert(thisObj.className);
	var thisClassName = thisObj.className;
	if (thisClassName == "even" || thisClassName == "odd") {
		thisObj.className = thisObj.rowIndex % 2 == 0 ? "even row_selected"
				: "odd row_selected";

		vsb.SelectedTableArray.push(thisObj.getAttribute("key_"));
		vsb.SelectedTable_TrObject_Array.push(thisObj);
	} else {

		thisObj.className = thisObj.rowIndex % 2 == 0 ? "even" : "odd";
		var SelectedTableArray = vsb.SelectedTableArray;
		var value = thisObj.getAttribute("key_");

		for (var i = 0; i < SelectedTableArray.length; i++) {
			if (SelectedTableArray[i] == value) {
				SelectedTableArray.splice(i, 1);
				vsb.SelectedTable_TrObject_Array.splice(i, 1);
				// alert(vsb.SelectedTableArray);
				return;
			}
		}
	}

	// alert(vsb.SelectedTableArray);
}

function setSelectedTableMitTrsAktivInaktiv_ALL() {

	var tblSort = document.getElementById("HTable" + vsb.fenster.program);
	var DispoBody;
	if (tblSort.nodeName != "TBODY")
		DispoBody = tblSort.lastChild;
	else
		DispoBody = tblSort;
	var rows = DispoBody.rows;

	for (var i = 0; i < rows.length; i++) {

		// alert(rows[i].nodeName);
		setSelectedTableMitTrsAktivInaktiv(rows[i]);
	}

}

function init_vsbsmart_elog_abmelden() {
	var paramObj = {};
	paramObj.class_ = "de.vsb.xglobal.web.session.SessionBean";
	paramObj.m = "session_invalidate";

	$.post(vsb.s.system.CONTEXTPATH + "/$.vsb5", paramObj,
			function(data, success) {
				if (data != "")
					alert(data);
				vsb.window.closeAlleFenster();
				location.href = vsb.s.system.CONTEXTPATH;
			}).fail(function(res) {
		vsb.alert(res.status + " " + res.statusText);
		location.href = vsb.s.system.CONTEXTPATH;
	});

};





 function execute_kopf_aktionen2(event, thisObj , value) {
	
//	if (vsb.SelectAktion2_param_array==null){
//	vsb.alert("error select aktion 34");
//		return;
//	}
//
//	var value = vsb.SelectAktion2_param_array[index]
//	var index = thisObj.selectedIndex;
//	if (index < 1) {
//	//	thisObj.selectedIndex = 0;
//		return false;
//	}

//	var tmp;
//	tmp = thisObj.options[index];
//	var value = tmp.value;
	

	if (value == "") {
//		thisObj.selectedIndex = 0;
		return false;
	}
	if (value.charAt(0) == "S") {// Server

		var view;
		// alert(value.startsWith("S_javascript:"));
		if (value.startsWith("S_javascript:")) {
			eval(value.substring(13));
			return;

		} else if (value == "S_Felderverwalten"
				|| value == "S_Felderverwalten_Dialog"
				|| value == "S_Sortierung") {
			var TYPE_1_INDEX_TABELLE = 1;
			var TYPE_3_INDEX_ORDER_BY = 3;
			var TYPE_7_INDEX_DIALOG = 7;

			var title, width, WEBTYPE;
			if (value == "S_Felderverwalten") {
				title = vsb.K.Spaltenverwalten;
				width = 1400;
				view = vsb.fenster.view_spaltenVerwalten;
				WEBTYPE = TYPE_1_INDEX_TABELLE;
			} else if (value == "S_Felderverwalten_Dialog") {
				value = "S_Felderverwalten";
				title = vsb.K.Dialog + ": " + vsb.K.Felderverwalten;
				width = 1400;
				view = vsb.fenster.view_spaltenVerwalten;
				WEBTYPE = TYPE_7_INDEX_DIALOG;
			} else {
				title = vsb.K.Sortierung;
				width = 1200;
				view = vsb.fenster.view_spaltenOrderByVerwalten;
				WEBTYPE = TYPE_3_INDEX_ORDER_BY;
			}
			Aktion_00(value, value, view, {
				tabelle : vsb.fenster.program,
				WEBTYPE : WEBTYPE
			}, function(data, req) {

				var dialogObj = vsb.dom.createDialog("Dia01", data, title,
						width);
				// dialogObj.bind('mousedown', false);

			});
	//		thisObj.selectedIndex = 0;

		} else {

	//		thisObj.selectedIndex = 0;

			Aktion_00(
					"eingang_SelectAktion",
					value,
					vsb.fenster.view_iWrite,
					{},
					function(data, ajax) {
						var AlertCode = ajax.getResponseHeader("alert");
						if (AlertCode == null || AlertCode == "") {
							if (value.indexOf("Neu") != -1) {

								executeDinamTabelle('navegation_aktualisieren');
							}
						}
					});

			return;

		}

	} else if (value.charAt(0) == "C") {

		var valueArray = value.split(vsb.s.StrTools.SPLIT2);
		// alert(valueArray)
		var valueArray_2 = valueArray[2];
		if (valueArray_2 == "javascript") {
			eval(valueArray[3]);
	//		thisObj.selectedIndex = 0;
			return;
		} else {
			vsb.table.Akt_CMLinks_execute({
				getAttribute : function() {
					return valueArray[3];
				}
			}, valueArray_2);
	//		thisObj.selectedIndex = 0;
		}
		// }

	} else {

	//	thisObj.selectedIndex = 1;
		alert("ERROR : 2359025902");

	}

};


function smart_base_kopf_vorbereitung(){
	Aktion_00('eingang_SelectAktion', 'Proz_01',
			vsb.fenster.view_iWrite,{}, function(data, req) {
					$("#dinamischeKopf2").append(data);		
//					if (true)
//						return;
//				
//					var neuOptionenArray= eval(data);
//					var tmp, textGroup;
//					var oOption;
//					var html="";
//					
//					
//					
//					vsb.SelectAktion2_param_array = []
//
//					for (var i = 0; i < neuOptionenArray.length; i++) {
//						tmp = neuOptionenArray[i];
//						vsb.SelectAktion2_param_array.push(tmp[0]);
//
//						html+="<input type='button' style='width:200px;margin:1px' value='"+tmp[1]+"'    onclick='vsb.SelectAktion2(event,this,"+i+")'   class='btn btn-secundary' />";
//					}
//					$("#dinamischeKopf2").append(html);		
	});
	
}


function Ubersicht_00(thisObj, jqueryObj) {
//	let tabelle = $('#'+tableId+' td');
	if (jqueryObj.css('white-space') == "nowrap"){
		jqueryObj.css('white-space', 'normal');
	//	vsb.effect.animate_standard_01(thisObj, "green");
		thisObj.value = thisObj.value.substring(0, thisObj.value.length-1)+ "2"
	}else{
		jqueryObj.css('white-space', 'nowrap');
	//	vsb.effect.animate_standard_01(thisObj, "green");
		thisObj.value = thisObj.value.substring(0, thisObj.value.length-1)+ "1"
	}

}





//__________________________________________________________________________________________________________________




function initNachrichten() {

	$
			.post(
					vsb.s.system.CONTEXTPATH
							+ "/de/vsb/baseweb/view/beans/service/SYWEBP_Nachrichten.vsb4",
					{
						m : "view_get_alle_nachrichten"

					},
					function(data, status) {
						
						let arrayBidi = JSON.parse(data);
						vsb.alleNachrichten_arrayBidi = 			arrayBidi;
						

						
						



						let B_INDEX = 0;
						let B_ID = 3;
						let B_NAME = 5;
						let B_DATUM = 10;
						let B_ZEIT = 11;
						let B_TEXT = 7;

						let sb = "";
						sb += '<h6 class="dropdown-header">' + vsb.K.Neu + ' '
								+ vsb.K.Nachrichten + ':</h6>';
		
						for (var i = 0; i < arrayBidi.length && i < 4; i++) {
							t = arrayBidi[i];
	
	

							sb +=

							'<div class="dropdown-divider"></div>'
									+ '<a class="dropdown-item"  href="javascript: ViewAllMessages(this, vsb.alleNachrichten_arrayBidi, '+i+')"  >'
									+ '<strong>'
									+ t[B_NAME].split("|")[0]
									+ '</strong>'
									+ '<span class="small float-right text-muted">'
									+ t[B_DATUM]
									+ ' '
									+ t[B_ZEIT]
									+ '</span>'
									+ '<div class="dropdown-message small">'
									+ t[B_TEXT]
									+ ' &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; </div>'
									+ '</a>';

						}

						sb += '<div class="dropdown-divider"></div>'
								+ ' <a class="dropdown-item small" href="#"  onclick="ViewAllMessages(this, vsb.alleNachrichten_arrayBidi)">View all messages</a>'
								+ ' </div>';

						sb += '<div class="dropdown-divider"></div>'
							+ ' <a class="dropdown-item small" href="#"  onclick="vsb.vsbsmart_dienste.NachrichtSendenDialog()">' + vsb.K.Neu + ' '
							+ vsb.K.Nachrichten + '</a>'
							+ ' </div>';
						
						
						
						let MessagesHaupId = document
								.getElementById("MessagesHaupId");

						if (arrayBidi.length > 0) {
							MessagesHaupId.innerHTML = arrayBidi.length + " "
									+ vsb.K.Nachricht;
							MessagesHaupId.className = "d-lg-inline";
						} else
							MessagesHaupId.className = "d-lg-none";
						let user_nachricht = document
								.getElementById("user_nachricht_id");
						user_nachricht.innerHTML = sb;

					});

}

function ViewAllMessages(thisObj, arrayBidi, index) {
	if (index){
		 arrayBidi =[	arrayBidi[index]];
	}
	
	
	var dialogObj = vsb.dom.createDialog_2("message_dialog_id",
			'<button class="btn btn-info btn-lg"><i class="fa fa-spinner fa-spin"></i>Loading</button>', true, {
		title :vsb.K.Nachrichten,
		resizable : true,
		height : 400,
		width : 800,
		position: {

	 	    at: 'center top+250',
	 	    of: document.body
	     },
		
		  open: function(e) {

		    },
		
		modal : false 
	});
	
	
	var id_table = "all_message_table_id";
	let wie_viel = 4;
	dialogObj.html("<table id='"+id_table+"' class='table table-striped table-bordered hover' style='width: 100%;' ><tr><td></td><tr></table>");
	
	let allPropertiesObj_optional2 = 	{
			data : arrayBidi,
	        columns: [
	            {title: "" },
	            {title: "" },
	            {title: vsb.K.Name },
	            {title: "" },
	            {title: ""  },
	            {title: vsb.K.Name  },
	            { title: "Sprache" },
	            { title: vsb.K.Nachricht },
	            { title: "Benutzer" },
	            { title: "Program" },
	            { title: vsb.K.Datum  },
	            { title: vsb.K.Zeit  }
	        ],
	//		"ordering": false,
			"deferRender" : false,
			"bJQueryUI" : false,
			"bDestroy" : true,
			"iDisplayLength" : wie_viel,
			"aLengthMenu" : [[wie_viel, 10, 25, 50, 100, -1],[wie_viel, 10, 25, 50, 100, "All"]],
			select: true,
			

			
		       "columnDefs": [
		            {
		                "targets": [ 0 ],
		                "visible": true,
		                "searchable": true
		   			
		            },
		            {
		                "targets": [ 1 ],
		                "visible": false,
		                "searchable": false
		            },
		            {
		                "targets": [ 2 ],
		                "visible": false,
		                "searchable": false
		            },
		            {
		                "targets": [ 3 ],
		                "visible": false,
		                "searchable": false
		            },
		            {
		                "targets": [ 4 ],
		                "visible": false,
		                "searchable": false
		            },
		            {
		                "targets": [ 5 ],
		                "visible": true,
		                "searchable": true,
		                "render": function ( data, type, row ) {

		                    return data.split("|")[0];

		                },
		            },

		            
		            {
		                "targets": [ 6 ],
		                "visible": false,
		                "searchable": false
		            },
		            {
		                "targets": [ 8 ],
		                "visible": false,
		                "searchable": false
		            },
		            {
		                "targets": [ 9 ],
		                "visible": false,
		                "searchable": false
		            }

		        ],

		};
	
	let table =$("#" + id_table).DataTable(allPropertiesObj_optional2);
	table.on( 'click', 'tr', function () {	
        var dataA = table.row( this ).data();
        if (!dataA)
        	return;

        if ( $(this).hasClass('selected') ) {
            $(this).removeClass('selected');
        }
        else {
            table.$('tr.selected').removeClass('selected');
            $(this).addClass('selected');
        }
        } );
	
	let html1 = ". <a href='#' id='all_message_table_id_button'  class='btn btn-danger btn-xs' data-toggle='modal' >"+vsb.K.Loeschen+"</a>";
	
	$("#all_message_table_id_length").append(html1);
	
	
    $('#all_message_table_id_button').click( function () {
        
    	
    	if (table.rows('.selected').data().length <1){
    		
    		vsb.alert("Wählen Sie bitte zuerst eine Nachricht aus", "", 5000);
    return;
    	}
    	
    	
       	
    	function executeDelete() {
    		$
    				.post(
    						vsb.s.system.CONTEXTPATH
    								+ "/de/vsb/baseweb/view/beans/service/SYWEBP_Nachrichten.vsb4",
    						{
    							m : "view_delete_alle_nachrichten",
    							data :table.row('.selected').data()

    						},
    						function(data, status) {
    							if (data == ""){
    								table.row('.selected').remove().draw( false );
    								initNachrichten();
    								return;
    							}
    							
    				
    						
    						
    						});
    	}
    	
    	
    	executeDelete();
     } );
	
	
//	 vsb.DeleteRecordModal =function (index) {
//		alert(index)
//		table.row('.selected').remove().draw( false );
//		
//	}
	
	

	
}

vsb.vsbsmart_dienste.NachrichtSendenDialog = function() {
//	var w = vsb.window.get_absolute_vater_window(window);
	
	var dialogObj = null;
	dialogObj = vsb.dom.createDialog_2("Allgemein4", "", true, {
		title : vsb.K.Nachrichtsenden,
		resizable : false,
		width : 600,
		modal : true,
		buttons : {
			Cancel : function() {
				dialogObj.dialog("close");
			}
		}
	});
	
	$.post(vsb.s.system.CONTEXTPATH +
			"/allgemeinNachrichtSenden.jsp",
			{}, function(data, textStatus) {
				dialogObj[0].innerHTML = data;
			});
};

vsb.vsbsmart_dienste.NachrichtSendenSpeichern = function(thisObj) {
	var div = thisObj.parentNode;
	var TEXTAREA = div.getElementsByTagName("TEXTAREA")[0].innerText;

	while (TEXTAREA.indexOf("\n") != -1)
		TEXTAREA = TEXTAREA.replace("\n", "<br />");

	var img = thisObj.nextSibling;
	if (TEXTAREA.length > 5000) {
		img.src = "/vsbsmart_dienste/img/Fehler.png";
		alert("TEXT MAX: 5000");
		img.style.visibility = "hidden";
		return;
	}
	var SELECT = div.getElementsByTagName("SELECT")[0];
	if (SELECT.selectedIndex == 0) {
		img.src = "/vsbsmart_dienste/img/Fehler.png";
		img.style.visibility = "visible";
		alert("Keine Benutzer");
		img.style.visibility = "hidden";
		return;
	}
	// new vsb.Ajax("sessionbase-session_invalidate---.vsb_s",
	// "ID=system&Aktion=Abmeldung", function(req){});
	$.post("sessionbase-NachrichtSenden-NachrichtSendenSpeichern--.vsb_s", {
		Nachricht : TEXTAREA,
		BenutzerAN : SELECT.options[SELECT.selectedIndex].value,
		b : vsb.b
	}, function(data, textStatus) {
		img.style.visibility = "visible";
		if (data == ""){
			img.src = "/vsbsmart_dienste/img/OK.png";
			initNachrichten();
		
		}else {
			img.src = "/vsbsmart_dienste/img/Fehler.png";
			alert(data);
		}

		window.setTimeout(function() {
			img.style.visibility = 'hidden';
		}, 3000);
		return true;

	});
};
