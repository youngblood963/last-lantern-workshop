// Extract the first plain inline script from the trusted game fixture.
// This helper is for test fixtures only and is not an HTML sanitizer.
module.exports=function inlineScript(html){
 const opening='<script>', closing='</script>';
 const start=html.indexOf(opening);
 if(start<0)throw Error('Missing inline game script');
 const bodyStart=start+opening.length, end=html.indexOf(closing,bodyStart);
 if(end<0)throw Error('Unterminated inline game script');
 return html.slice(bodyStart,end);
};
