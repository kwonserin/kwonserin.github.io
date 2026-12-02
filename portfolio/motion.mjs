// Rear cards sample the leader's actual position history, including turns.
export const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export class Spring {
  constructor(x=0,y=0,stiffness=210,damping=29){Object.assign(this,{x,y,vx:0,vy:0,stiffness,damping});}
  reset(x,y){Object.assign(this,{x,y,vx:0,vy:0});}
  step(tx,ty,dt){
    const count=Math.max(1,Math.ceil(dt/.008)),h=dt/count;
    for(let i=0;i<count;i++){
      this.vx+=((tx-this.x)*this.stiffness-this.vx*this.damping)*h;
      this.vy+=((ty-this.y)*this.stiffness-this.vy*this.damping)*h;
      this.x+=this.vx*h;this.y+=this.vy*h;
    }
  }
}
export class TrailScene {
  constructor(count=6){
    this.count=count;this.leader=new Spring(0,0,245,31);this.camera=new Spring(0,0,115,22);
    this.cards=Array.from({length:count},()=>new Spring(0,0,235,30));
    this.history=[];this.pointer={x:0,y:0};this.active=false;
    this.resize(1440,900,270,0);
  }
  resize(width,height,cardWidth,now){
    Object.assign(this,{width,height,cardWidth,cardHeight:cardWidth*202.6875/360});
    this.mobile=width<=700;this.gapX=clamp(width/100,7,20);this.gapY=this.gapX*.62;
    this.origin={x:width/2-(this.count-1)*this.gapX/2,y:height*(this.mobile?.37:.32)};
    this.pointer={...this.origin};this.active=false;
    this.leader.reset(this.origin.x,this.origin.y);this.camera.reset(0,0);
    this.cards.forEach((card,i)=>card.reset(this.origin.x+i*this.gapX,this.origin.y+i*this.gapY));
    this.history=[{time:now-2000,x:this.origin.x,y:this.origin.y},{time:now,x:this.origin.x,y:this.origin.y}];
  }
  move(x,y){this.active=true;this.pointer={x,y};}
  release(){this.active=false;}
  sample(time){
    const list=this.history;
    if(time<=list[0].time)return list[0];
    for(let i=list.length-1;i>0;i--){
      if(list[i-1].time<=time){
        const a=list[i-1],b=list[i],t=clamp((time-a.time)/(b.time-a.time||1),0,1);
        return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
      }
    }
    return list[list.length-1];
  }
  step(now,dt,reduced=false){
    const dx=this.active?this.pointer.x-this.width/2:0,dy=this.active?this.pointer.y-this.height*.4:0;
    const pad=this.cardWidth*.58;
    const tx=clamp(this.origin.x+dx*(this.mobile?.36:.76),pad,this.width-pad-(this.count-1)*this.gapX);
    const ty=clamp(this.origin.y+dy*.64,100+this.cardHeight/2,this.height-this.cardHeight/2-32);
    if(reduced){
      this.leader.reset(this.origin.x,this.origin.y);this.camera.reset(0,0);
      this.cards.forEach((card,i)=>card.reset(this.origin.x+i*this.gapX,this.origin.y+i*this.gapY));
      return;
    }
    this.leader.step(tx,ty,dt);this.camera.step(dx*.065,dy*.045,dt);
    this.history.push({time:now,x:this.leader.x,y:this.leader.y});
    while(this.history.length>2&&this.history[1].time<now-1600)this.history.shift();
    this.cards[0].reset(this.leader.x,this.leader.y);
    for(let i=1;i<this.count;i++){
      const past=this.sample(now-i*82);
      this.cards[i].step(past.x+i*this.gapX,past.y+i*this.gapY,dt);
    }
  }
}
