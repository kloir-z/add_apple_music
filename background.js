// Background Script for Apple Music Playlist Adder

// 拡張機能のインストール時の初期化
chrome.runtime.onInstalled.addListener(function() {
    console.log('🎵 Apple Music Playlist Adder がインストールされました');
    
    // デフォルト設定を保存
    chrome.storage.local.set({
        playlistName: 'spotify-chill',
        delayTime: 2000
    });
});

// メッセージの中継 (popup.js から content.js への通信をサポート)
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    // ポップアップからの進捗更新メッセージを他の部分に転送
    if (request.action === 'updateProgress' || request.action === 'showResult') {
        // 現在のタブのポップアップに転送
        chrome.runtime.sendMessage(request);
    }
});

// タブの更新を監視してcontent scriptの再注入を管理
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
    if (changeInfo.status === 'complete' && tab.url && tab.url.includes('music.apple.com')) {
        console.log('Apple Musicページが読み込まれました:', tab.url);
    }
});

// アクションボタンクリック時の処理
chrome.action.onClicked.addListener(function(tab) {
    if (tab.url.includes('music.apple.com')) {
        // ポップアップを開く（manifest.jsonで指定済み）
        console.log('Apple Musicページでアクションがクリックされました');
    } else {
        // Apple Music以外のページの場合は警告
        chrome.tabs.create({
            url: 'https://music.apple.com'
        });
    }
});

console.log('🎵 Apple Music Playlist Adder Background Script が起動しました');