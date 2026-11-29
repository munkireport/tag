// Preserve PHP listing search: "tag = foo" → column search on tag.tag
var tagEqualsFilter = function(colNumber, d){
    if (d.search.value.match(/^tag = .+$/)) {
        d.columns[colNumber].search.value = d.search.value.replace(/tag = /, '');
        d.search.value = '';
    }
}

// Match PHP: always format (including 0 / NaN); title = i18n(checkin)+llll with no space
var formatTagCheckin = function(colNumber, row){
    var col = $('td:eq('+colNumber+')', row),
        checkin = parseInt(col.html(), 10),
        date = new Date(checkin * 1000);
    col.html('<span title="'+i18n.t('checkin')+moment(date).format('llll')+'">'+moment(date).fromNow()+'</span>');
}
