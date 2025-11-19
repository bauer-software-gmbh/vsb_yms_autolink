$(function () {
    //navigator.userLanguage = 'fr';

    /*                 if ($.fn.themeswitcher) {
                        $('#switcher')
                            .css('padding-bottom', '8px')
                            .before('<h4>Use the themeroller to dynamically change look and feel</h4>')
                            .themeswitcher({imgpath: "images/"});
                    } */





    var defaultOptions = {
        //availableListPosition: 'bottom',
        moveEffect: 'blind',
        moveEffectOptions: { direction: 'vertical' },
        moveEffectSpeed: 'fast'
    };

    var widgets = {
        'simple': $.extend($.extend({}, defaultOptions), {
            sortMethod: null,
            sortable: true
        })
    };



    $.each(widgets, function (k, i) {




        $('#multiselect_' + k).multiselect(i).on('multiselectChange', function (evt, ui) {


            var values = $.map(ui.optionElements, function (opt) { return $(opt).attr('value'); }).join(', ');
            $('#debug_' + k).prepend($('<div></div>').text('Multiselect change event! ' + (ui.optionElements.length == $('#multiselect_' + k).find('option').length ? 'all ' : '') + (ui.optionElements.length + ' value' + (ui.optionElements.length > 1 ? 's were' : ' was')) + ' ' + (ui.selected ? 'selected' : 'deselected') + ' (' + values + ')'));
        }).on('multiselectSearch', function (evt, ui) {
            $('#debug_' + k).prepend($('<div></div>').text('Multiselect beforesearch event! searching for "' + ui.term + '"'));
        }).closest('form').submit(function (evt) {
            evt.preventDefault(); evt.stopPropagation();

            $('#debug_' + k).prepend($('<div></div>').text("Submit query = " + $(this).serialize()));

            return false;
        });


        $('#btnSearch_' + k).click(function () {
            $('#multiselect_' + k).multiselect('search', $('#txtSearch_' + k).val());
        });

    });

    // $('.multiselect').multiselect('locale', $(this).val() );

     $('.multiselect').multiselect('locale', vsb.sprache_mutliselect_javascript);






    // post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', param,
    // function (data) {

    //     if (data == '') {
    //         vsb.effect.animate_standard_01(thisObj, "green");
    //         var value = thisObj.value;
    //         thisObj.value = " OK";
    //         window.setTimeout(function () {
    //             thisObj.value = value;




    //             //	berechtigung_program_dialog(this,{prg:objParam.prg});

    //             // berechtigung_sql_dialog(thisObj,tabelle_voll_name,program_nr,index_2,mehr_param,html_kopf);

    //         }, 2000);

    //         $('#cont' + objParam.mod).collapse('hide');
    //         return;

    //     } else
    //         vsb.effect.animate_standard_01(thisObj, "red");
    //     thisObj.title = data;
    //     $('#cont' + objParam.mod).append('<div style="color:red">' + data + '</div>');
    //     vsb.alert(data);
    // });


    /*                 $('#selectLocale').change(function() {
                        $('.multiselect').multiselect('locale', $(this).val() );
                    }); */

    // build locale options
    /*                 for (var locale in $.uix.multiselect.i18n) {
                        $('#selectLocale').append($('<option></option>').attr('value', locale).text(locale.length == 0 ? '(default)' : locale));
                    }

                    alert($('#multiselect').multiselect('locale'))
                    $('#selectLocale').val($('#multiselect').multiselect('locale')); */

});






function init_typ_array_string_json_view_multiselect(prgnr,modnr){

  init_typ_array_string_json_view_multiselect__2 =function(evt, ui) {

  //  alert("Init " + ui.term)
    // by default, clear out all results
    $(this).find('option:not(:selected)').remove().end().multiselect('refresh');
    // test that we only have valid characters to search...

    // if (/^[0-9a-z\s]+$/i.test(ui.term)) {

        post_04('de.vsb.web_webservice.view.BerechtigungGlobalView', { m: "berechtigung_element_dialog_ARRAY_STRING_JSON_VIEW_MULTISELECT", prg:prgnr,mod:modnr,value:ui.term },
            function (json, s) {
                json = JSON.parse(json);
                if (s === 'success') {

              //      alert("TEST");

                 //   alert("Json länge: " + json.length);
                   // var select = document.getElementById("multiselect_simple");
                   // if (select.options.length == 0) {
                      //  alert(select.options.length);
                        for (var i = 0; i < json.length; i++) {
                          // alert(json[i][0])
                          // alert(json[i][1])
                            if ($("#multiselect_simple option[value='" + json[i][0] + "']").length == 0)
                            {


                                $('#multiselect_simple').append("<option value='" + json[i][0] + "'>" + json[i][1] + " (" + json[i][0] + ")</option>");

                            }
                            // now have option.text, option.value
                        }
                        $('#multiselect_simple').multiselect('refresh');
                       // alert("REFRESH");
                        return;

                }
            });
    // } else {
    //     // remove all unselected options and refresh
    //     evt.preventDefault(); // cancel search
    // }
    evt.preventDefault();
    return true;
}
//   $('#multiselect_simple').bind('multiselectSearch', init_typ_array_string_json_view_multiselect__2);

$('#multiselect_simple').bind('multiselectSearch', init_typ_array_string_json_view_multiselect__2);


//$('#_34958734598720552').on('keyup', init_typ_array_string_json_view_multiselect__2);
//$('#multiselect_simple').bind('multiselectSearch', init_typ_array_string_json_view_multiselect__2);


}
