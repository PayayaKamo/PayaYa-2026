'use strict';
(()=>{
 const qr=new URL('assets/wechat-qr.webp',document.currentScript.src).href;
 const external='target="_blank" rel="noopener noreferrer"';
 const profiles=[
  ['PayaYa','1865344307','绘日记归档与资源分享','https://www.xiaohongshu.com/user/profile/612e400300000000020252ba'],
  ['PayayaKamo','42994070666','网站开发、科技与绘画','https://www.xiaohongshu.com/user/profile/6788e712000000000601ecb1']
 ];
 const markup=`<div class="author-links" aria-label="PayaYa 的其他账号和站点">
 <div class="profiles">${profiles.map(([name,number,desc,url])=>`<a class="profile" href="${url}" ${external} title="${desc}"><strong>@${name} <i>↗</i></strong><span>小红书号 ${number}</span><small>${desc}</small></a>`).join('')}</div>
 <div class="author-sites"><a href="https://github.com/PayayaKamo" ${external} title="账号主页与日常更新">GitHub 主页 ↗</a><a href="https://github.com/PayayaKamo/PayaYa-2026" ${external} title="年度报告源码">年报仓库 ↗</a><a href="https://github.com/PayayaKamo/namoridane" ${external} title="绘日记图鉴源码与数据管线">图鉴仓库 ↗</a></div>
 <button type="button" class="wechat-link" aria-haspopup="dialog" title="更新提醒与幕后记录"><span>微信公众号 · @PayapayaYa</span><strong>查看二维码</strong></button></div>`;
 window.authorLinks=markup;
 document.querySelector('[data-author-links]')?.insertAdjacentHTML('afterbegin',markup);
 const dialog=document.createElement('dialog');
 dialog.className='qr-popup';
 dialog.setAttribute('aria-labelledby','qr-title');
 dialog.innerHTML=`<button type="button" class="qr-close" aria-label="关闭二维码">×</button><h3 id="qr-title">微信公众号 · @PayapayaYa</h3><p>更新提醒与幕后记录</p><a href="${qr}" ${external} aria-label="打开原尺寸公众号二维码"><img src="${qr}" alt="PayapayaYa 微信公众号二维码"></a><small>用微信扫一扫，或长按保存二维码</small>`;
 document.body.append(dialog);
 document.addEventListener('click',e=>{
  if(e.target.closest('.wechat-link'))dialog.showModal();
  if(e.target.closest('.qr-close')||e.target===dialog)dialog.close();
 });
 dialog.addEventListener('keydown',e=>e.stopPropagation());
})();
