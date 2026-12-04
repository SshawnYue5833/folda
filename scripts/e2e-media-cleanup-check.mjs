import automator from 'miniprogram-automator';

const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const state = await mp.evaluate(function () {
  const fs = wx.getFileSystemManager();
  const paths = [
    'http://usr/folda-media/audio/media_mx3abk2r_goh4fo5.mp3',
    'http://usr/folda-media/handwriting/media_mx3abm3c_k3rtw16.png',
  ];
  return paths.map(function (path) {
    try {
      fs.accessSync(path);
      return { path: path, exists: true };
    } catch (error) {
      return { path: path, exists: false };
    }
  });
});
console.log(JSON.stringify(state, null, 2));
mp.disconnect();
