// Apple Music用のContent Script
// complete_workflow.jsの機能を拡張機能向けに調整

// メッセージリスナー
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'addSongsToPlaylist') {
        handleAddSongsToPlaylist(request.songs, request.playlistName, request.delayTime)
            .then(results => {
                sendResponse({ success: true, results: results });
            })
            .catch(error => {
                sendResponse({ success: false, error: error.message });
            });
        return true; // 非同期レスポンスを示す
    }
});

// 複数楽曲をプレイリストに追加する関数
async function handleAddSongsToPlaylist(songQueries, playlistName, delayBetweenSongs = 2000) {
    console.log('=== Apple Music 拡張機能: 複数楽曲の一括追加開始 ===');
    console.log(`対象プレイリスト: "${playlistName}"`);
    console.log(`処理対象楽曲数: ${songQueries.length}`);
    console.log(`楽曲間の待機時間: ${delayBetweenSongs}ms`);
    
    const results = {
        total: songQueries.length,
        successful: 0,
        failed: 0,
        errors: []
    };
    
    for (let i = 0; i < songQueries.length; i++) {
        const songQuery = songQueries[i];
        console.log(`\n🎵 [${i + 1}/${songQueries.length}] 処理中: "${songQuery}"`);
        
        // ポップアップに進捗を通知
        chrome.runtime.sendMessage({
            action: 'updateProgress',
            current: i + 1,
            total: songQueries.length,
            currentSong: songQuery
        });
        
        try {
            const success = await addSongToPlaylist(songQuery, playlistName);
            if (success) {
                results.successful++;
                console.log(`✅ [${i + 1}/${songQueries.length}] 成功: "${songQuery}"`);
            } else {
                results.failed++;
                results.errors.push({ song: songQuery, error: '処理失敗' });
                console.log(`❌ [${i + 1}/${songQueries.length}] 失敗: "${songQuery}"`);
            }
        } catch (error) {
            results.failed++;
            results.errors.push({ song: songQuery, error: error.message });
            console.error(`💥 [${i + 1}/${songQueries.length}] 例外発生: "${songQuery}" - ${error.message}`);
        }
        
        // 最後の楽曲でなければ待機
        if (i < songQueries.length - 1) {
            console.log(`⏳ 次の楽曲まで ${delayBetweenSongs}ms 待機中...`);
            await new Promise(resolve => setTimeout(resolve, delayBetweenSongs));
        }
    }
    
    // 結果をポップアップに通知
    chrome.runtime.sendMessage({
        action: 'showResult',
        results: results
    });
    
    // 結果サマリーを表示
    console.log('\n=== 処理結果サマリー ===');
    console.log(`📊 成功: ${results.successful}/${results.total}`);
    console.log(`📊 失敗: ${results.failed}/${results.total}`);
    console.log(`📊 成功率: ${((results.successful / results.total) * 100).toFixed(1)}%`);
    
    if (results.errors.length > 0) {
        console.log('\n❌ 失敗した楽曲:');
        results.errors.forEach((error, index) => {
            console.log(`  ${index + 1}. "${error.song}" - ${error.error}`);
        });
    }
    
    return results;
}

// 単一楽曲をプレイリストに追加する関数 (complete_workflow.jsから移植)
async function addSongToPlaylist(songQuery, playlistName = 'spotify-chill') {
    console.log('=== Apple Music 楽曲追加開始 ===');
    console.log(`検索クエリ: "${songQuery}"`);
    console.log(`対象プレイリスト: "${playlistName}"`);
    
    try {
        // ステップ1: 検索実行
        console.log('\n--- ステップ1: 検索実行 ---');
        
        const searchInput = document.querySelector('[data-testid="search-input__text-field"]');
        if (!searchInput) {
            throw new Error('検索フィールドが見つかりません');
        }
        
        console.log('検索フィールド発見:', searchInput);
        
        // Reactの場合のvalue設定
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        nativeInputValueSetter.call(searchInput, songQuery);
        
        // フォーム送信を試行
        const form = searchInput.closest('form');
        if (form) {
            console.log('フォーム送信中...');
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
        
        // 検索ボタンのクリックも試行
        const searchButton = document.querySelector('[data-testid="search-input__search-button"]') ||
                            document.querySelector('button[type="submit"]') ||
                            searchInput.parentElement.querySelector('button');
        if (searchButton) {
            console.log('検索ボタンクリック中...');
            searchButton.click();
        }
        
        // 検索結果の表示を待機
        console.log('検索結果を待機中...');
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // ステップ2: 楽曲検索結果の取得と3点メニューをクリック
        console.log('\n--- ステップ2: 楽曲選択と3点メニュー ---');
        
        function findSongResults() {
            const searchResults = document.querySelectorAll('[data-testid="top-search-result"]');
            const songResults = [];

            searchResults.forEach(result => {
                const subtitle = result.querySelector('[data-testid="top-search-result-subtitle"]');
                if (subtitle && subtitle.textContent.includes('曲')) {
                    songResults.push(result);
                    console.log('曲を発見:', subtitle.textContent);
                }
            });

            return songResults;
        }
        
        function clickSongMoreButton(songElement) {
            const moreButton = songElement.querySelector('[data-testid="more-button"]');
            if (moreButton) {
                console.log('詳細ボタンをクリック');
                moreButton.click();
                return true;
            }
            return false;
        }
        
        const songs = findSongResults();
        console.log('見つかった曲の数:', songs.length);
        
        if (songs.length === 0) {
            console.warn(`⚠️ 楽曲が見つかりませんでした: "${songQuery}"`);
            console.log('🔍 検索結果の詳細:');
            const allResults = document.querySelectorAll('[data-testid="top-search-result"]');
            console.log(`総検索結果数: ${allResults.length}`);
            allResults.forEach((result, index) => {
                const subtitle = result.querySelector('[data-testid="top-search-result-subtitle"]');
                console.log(`結果 ${index + 1}: ${subtitle ? subtitle.textContent : '不明'}`);
            });
            throw new Error('楽曲が見つかりませんでした');
        }
        
        // 最初の曲の詳細ボタンをクリック
        if (!clickSongMoreButton(songs[0])) {
            throw new Error('詳細ボタンをクリックできませんでした');
        }
        
        // メニューの表示を待機
        console.log('コンテキストメニューを待機中...');
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // ステップ3: プレイリストに追加
        console.log('\n--- ステップ3: プレイリストに追加 ---');
        
        // プレイリストに追加メニューを探す
        const addToPlaylistElements = Array.from(document.querySelectorAll('*')).filter(el => {
            const text = el.textContent || '';
            return text.includes('プレイリストに追加');
        });
        
        if (addToPlaylistElements.length === 0) {
            throw new Error('プレイリストに追加メニューが見つかりません');
        }
        
        console.log('プレイリストに追加メニューを発見');
        
        // プレイリストに追加メニューをホバー
        const addToPlaylistMenu = addToPlaylistElements[0];
        
        addToPlaylistMenu.dispatchEvent(new MouseEvent('mouseover', {
            bubbles: true,
            cancelable: true,
            view: window
        }));
        
        addToPlaylistMenu.dispatchEvent(new MouseEvent('mouseenter', {
            bubbles: true,
            cancelable: true,
            view: window
        }));
        
        console.log('プレイリストに追加メニューにホバー中...');
        
        // サブメニューの表示を待機
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // 指定したプレイリストボタンを探してクリック
        const playlistButton = document.querySelector(`button[title="${playlistName}"]`);
        
        if (playlistButton) {
            console.log(`${playlistName}ボタンを発見、クリック中...`);
            playlistButton.click();
            console.log(`✅ "${songQuery}" を "${playlistName}" に追加しました！`);
            return true;
        } else {
            // 代替方法: テキストでプレイリストを探す
            const allButtons = document.querySelectorAll('button');
            const targetPlaylistButton = Array.from(allButtons).find(btn => 
                btn.textContent.includes(playlistName) || 
                btn.getAttribute('title') === playlistName
            );
            
            if (targetPlaylistButton) {
                console.log('代替方法でプレイリストボタンを発見、クリック中...');
                targetPlaylistButton.click();
                console.log(`✅ "${songQuery}" を "${playlistName}" に追加しました！`);
                return true;
            } else {
                throw new Error(`プレイリスト "${playlistName}" が見つかりませんでした`);
            }
        }
        
    } catch (error) {
        console.error('❌ エラー:', error.message);
        console.error(`❌ "${songQuery}" の追加に失敗しました`);
        console.log('📝 失敗の詳細: ', {
            timestamp: new Date().toISOString(),
            query: songQuery,
            playlist: playlistName,
            error: error.message,
            step: getErrorStep(error.message)
        });
        return false;
    }
}

// エラーステップを特定する関数
function getErrorStep(errorMessage) {
    if (errorMessage.includes('検索フィールド')) return '検索フィールド取得';
    if (errorMessage.includes('楽曲が見つかりません')) return '楽曲検索';
    if (errorMessage.includes('詳細ボタン')) return '詳細ボタンクリック';
    if (errorMessage.includes('プレイリストに追加メニュー')) return 'メニュー表示';
    if (errorMessage.includes('プレイリスト') && errorMessage.includes('見つかりません')) return 'プレイリスト選択';
    return '不明なステップ';
}

console.log('🎵 Apple Music Playlist Adder Content Script が読み込まれました');