(()=>{
 const dialog=document.getElementById('credentialViewer');
 const image=document.getElementById('largeCertificate');
 const link=document.getElementById('verifyCertificate');
 const pdf=document.getElementById('originalCertificate');
 for(const item of document.querySelectorAll('.credential')){
   const openCertificate=()=>{
     const name=item.querySelector('h3').textContent;
     const issuer=item.querySelector('.provider').textContent;
     const date=item.querySelector('time').textContent;
     const base='credentials/'+item.dataset.key;
     const url=item.querySelector('.verify');
     const online=url.hostname==='coursera.org';
     dialog.querySelector('h2').textContent=name;
     dialog.querySelector('.certificate-caption strong').textContent=issuer;
     dialog.querySelector('.certificate-caption span').textContent=date+(online?'':' · Verification codes appear at the bottom of the PDF.');
     image.alt=name+' certificate issued to Nikhil Chetry on '+date;
     image.src=base+'.jpg';
     link.hidden=!online;
     if(online)link.href=url.href;else link.removeAttribute('href');
     pdf.href=base+'.pdf';
     dialog.showModal();
     dialog.scrollTop=0;
   };
   item.querySelector('.preview').onclick=openCertificate;
   item.querySelector('.paper').onclick=openCertificate;
 }
})();
