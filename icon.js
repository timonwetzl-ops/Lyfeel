/* LYFEEL – quadratisches App-Icon für „Zum Home-Bildschirm“ (iPhone): wird aus icon-maskable.svg als PNG erzeugt. */
(function(){
  try{if(localStorage.getItem('lyfeel-icon'))return}catch(e){}
  try{
    var img=new Image();
    img.onload=function(){
      try{
        var c=document.createElement('canvas');c.width=c.height=180;
        c.getContext('2d').drawImage(img,0,0,180,180);
        var url=c.toDataURL('image/png');
        document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(function(l){l.remove()});
        var l=document.createElement('link');l.rel='apple-touch-icon';l.sizes='180x180';l.href=url;
        document.head.appendChild(l);
      }catch(e){}
    };
    img.src='/icon-maskable.svg';
  }catch(e){}
})();
