document.addEventListener('DOMContentLoaded',()=>{
  const C=window.Carnival,s=C.state;
  const tut=document.getElementById('tutorialProgress'),ten=document.getElementById('levelTenProgress');
  const tutorialCount=document.getElementById('tutorialCount');
  const complete=document.getElementById('completeTutorial');
  const count=C.countTutorial();
  if(!s.tutorialComplete){
    tut.hidden=false;
    tutorialCount.textContent=`${count} / 4 ATTRACTIONS TRIED`;
    document.getElementById('hubMessage').textContent='A first visit: meet each performer and try each attraction once.';
    if(complete){complete.hidden=count<4;complete.addEventListener('click',()=>{
      if(C.countTutorial()<4)return;
      s.tutorialComplete=true;s.dial=2;s.winsAtTen=0;C.save();
      C.go('level-up.html?tutorial=1&level=2');
    });}
  }else{
    tut.hidden=true;
    document.getElementById('hubMessage').textContent='Choose any attraction, in any order. Each individual victory turns the dial one notch higher.';
  }
  ten.hidden=!(s.tutorialComplete&&s.dial===10);
  document.getElementById('levelTenCount').textContent=s.winsAtTen;
  const dialLabel=document.querySelector('.dial-side-label');
  if(dialLabel)dialLabel.textContent=s.dial===11?'OVERDRIVE':s.dial===10?'THE FINAL NOTCH':'THE INTENSITY DIAL';
  document.querySelectorAll('.performer-station').forEach(a=>a.addEventListener('click',()=>sessionStorage.setItem('midnight-current-mode',s.tutorialComplete?'normal':'tutorial')));
});