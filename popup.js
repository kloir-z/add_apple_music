document.addEventListener('DOMContentLoaded', function() {
    const playlistNameInput = document.getElementById('playlistName');
    const jsonFileInput = document.getElementById('jsonFile');
    const jsonTextInput = document.getElementById('jsonText');
    const delayTimeSelect = document.getElementById('delayTime');
    const searchDelaySelect = document.getElementById('searchDelay');
    const startButton = document.getElementById('startButton');
    const statusDiv = document.getElementById('status');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const songCountDiv = document.getElementById('songCount');
    
    // タブ関連の要素
    const fileTab = document.getElementById('fileTab');
    const textTab = document.getElementById('textTab');
    const fileInput = document.getElementById('fileInput');
    const textInput = document.getElementById('textInput');
    
    let selectedSongs = [];
    let currentInputMode = 'file'; // 'file' または 'text'
    
    // 設定を復元
    chrome.storage.local.get(['playlistName', 'delayTime', 'searchDelay'], function(result) {
        if (result.playlistName) {
            playlistNameInput.value = result.playlistName;
        }
        if (result.delayTime) {
            delayTimeSelect.value = result.delayTime;
        }
        if (result.searchDelay) {
            searchDelaySelect.value = result.searchDelay;
        }
    });
    
    // 設定を保存
    function saveSettings() {
        chrome.storage.local.set({
            playlistName: playlistNameInput.value,
            delayTime: delayTimeSelect.value,
            searchDelay: searchDelaySelect.value
        });
    }
    
    playlistNameInput.addEventListener('change', saveSettings);
    delayTimeSelect.addEventListener('change', saveSettings);
    searchDelaySelect.addEventListener('change', saveSettings);
    
    // タブ切り替え機能
    function switchTab(mode) {
        currentInputMode = mode;
        
        if (mode === 'file') {
            fileTab.classList.add('active');
            textTab.classList.remove('active');
            fileInput.classList.remove('hidden');
            textInput.classList.add('hidden');
        } else {
            fileTab.classList.remove('active');
            textTab.classList.add('active');
            fileInput.classList.add('hidden');
            textInput.classList.remove('hidden');
        }
        
        // 入力をクリア
        selectedSongs = [];
        songCountDiv.textContent = '';
        startButton.disabled = true;
    }
    
    fileTab.addEventListener('click', () => switchTab('file'));
    textTab.addEventListener('click', () => switchTab('text'));
    
    // テキスト入力処理
    jsonTextInput.addEventListener('input', function() {
        const text = this.value.trim();
        if (text) {
            try {
                const jsonData = JSON.parse(text);
                selectedSongs = processJsonData(jsonData);
                
                if (selectedSongs.length > 0) {
                    songCountDiv.textContent = `${selectedSongs.length}曲が見つかりました`;
                    songCountDiv.style.color = '#4CAF50';
                    startButton.disabled = false;
                    showStatus(`✅ ${selectedSongs.length}曲を読み込みました`, 'success');
                } else {
                    songCountDiv.textContent = '有効な楽曲が見つかりませんでした';
                    songCountDiv.style.color = '#f44336';
                    startButton.disabled = true;
                    showStatus('❌ 有効な楽曲が見つかりませんでした', 'error');
                }
            } catch (error) {
                songCountDiv.textContent = 'JSON形式エラー';
                songCountDiv.style.color = '#f44336';
                startButton.disabled = true;
                if (text.length > 10) { // 短いテキストではエラー表示しない
                    showStatus('❌ JSON形式が正しくありません', 'error');
                }
            }
        } else {
            selectedSongs = [];
            songCountDiv.textContent = '';
            startButton.disabled = true;
        }
    });
    
    // JSONファイル選択処理
    jsonFileInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (file && file.type === 'application/json') {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const jsonData = JSON.parse(e.target.result);
                    selectedSongs = processJsonData(jsonData);
                    
                    if (selectedSongs.length > 0) {
                        songCountDiv.textContent = `${selectedSongs.length}曲が見つかりました`;
                        songCountDiv.style.color = '#4CAF50';
                        startButton.disabled = false;
                        showStatus(`✅ ${selectedSongs.length}曲を読み込みました`, 'success');
                    } else {
                        songCountDiv.textContent = '有効な楽曲が見つかりませんでした';
                        songCountDiv.style.color = '#f44336';
                        startButton.disabled = true;
                        showStatus('❌ 有効な楽曲情報が見つかりませんでした', 'error');
                    }
                } catch (error) {
                    songCountDiv.textContent = 'JSONファイルの形式が正しくありません';
                    songCountDiv.style.color = '#f44336';
                    startButton.disabled = true;
                    showStatus('❌ JSONファイルの解析に失敗しました', 'error');
                }
            };
            reader.readAsText(file);
        } else {
            showStatus('❌ JSONファイルを選択してください', 'error');
        }
    });
    
    // JSONデータを処理して楽曲リストを作成
    function processJsonData(jsonData) {
        let songs = [];
        
        if (Array.isArray(jsonData)) {
            songs = jsonData.map(item => {
                if (typeof item === 'string') {
                    // 文字列の場合は、名前とアーティストを分離するのが難しいので、検索クエリとして保持
                    return { searchQuery: item, name: item, artist: '' };
                } else if (item.name && item.artist) {
                    return { searchQuery: `${item.name} ${item.artist}`, name: item.name, artist: item.artist };
                } else if (item.title && item.artist) {
                    return { searchQuery: `${item.title} ${item.artist}`, name: item.title, artist: item.artist };
                } else if (item.song && item.artist) {
                    return { searchQuery: `${item.song} ${item.artist}`, name: item.song, artist: item.artist };
                } else {
                    console.warn('楽曲情報の形式が不正です:', item);
                    return null;
                }
            }).filter(Boolean);
        } else if (jsonData.songs && Array.isArray(jsonData.songs)) {
            songs = jsonData.songs.map(song => {
                if (typeof song === 'string') {
                    return { searchQuery: song, name: song, artist: '' };
                } else if (song.name && song.artist) {
                    return { searchQuery: `${song.name} ${song.artist}`, name: song.name, artist: song.artist };
                } else if (song.title && song.artist) {
                    return { searchQuery: `${song.title} ${song.artist}`, name: song.title, artist: song.artist };
                } else {
                    return null;
                }
            }).filter(Boolean);
        }
        
        return songs;
    }
    
    // ステータス表示
    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = `status ${type}`;
        statusDiv.classList.remove('hidden');
    }
    
    // プログレスバー更新
    function updateProgress(current, total) {
        const percentage = (current / total) * 100;
        progressBar.style.width = percentage + '%';
        
        if (current === total) {
            setTimeout(() => {
                progressContainer.classList.add('hidden');
            }, 2000);
        }
    }
    
    // 楽曲追加開始
    startButton.addEventListener('click', async function() {
        if (selectedSongs.length === 0) {
            const inputSource = currentInputMode === 'file' ? 'JSONファイル' : 'JSONテキスト';
            showStatus(`❌ ${inputSource}を入力してください`, 'error');
            return;
        }
        
        // 現在のタブがApple Musicかチェック
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const currentTab = tabs[0];
        
        if (!currentTab.url.includes('music.apple.com')) {
            showStatus('❌ Apple Musicのページで実行してください', 'error');
            return;
        }
        
        const playlistName = playlistNameInput.value.trim();
        const delayTime = parseInt(delayTimeSelect.value);
        const searchDelay = parseInt(searchDelaySelect.value);
        
        if (!playlistName) {
            showStatus('❌ プレイリスト名を入力してください', 'error');
            return;
        }
        
        // UIを無効化
        startButton.disabled = true;
        startButton.textContent = '処理中...';
        progressContainer.classList.remove('hidden');
        progressBar.style.width = '0%';
        
        showStatus(`🎵 ${selectedSongs.length}曲の追加を開始しています...`, 'info');
        
        try {
            // Content scriptに楽曲追加を指示
            const response = await chrome.tabs.sendMessage(currentTab.id, {
                action: 'addSongsToPlaylist',
                songs: selectedSongs,
                playlistName: playlistName,
                delayTime: delayTime,
                searchDelay: searchDelay
            });
            
            if (response.success) {
                showStatus(`✅ 処理完了: 成功 ${response.results.successful}/${response.results.total}曲`, 'success');
            } else {
                showStatus(`❌ 処理中にエラーが発生しました: ${response.error}`, 'error');
            }
            
        } catch (error) {
            console.error('エラー:', error);
            showStatus('❌ 拡張機能エラー: ページを再読み込みしてください', 'error');
        } finally {
            // UIを復元
            startButton.disabled = false;
            startButton.textContent = '楽曲追加を開始';
        }
    });
    
    // Content scriptからの進捗更新を受信
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.action === 'updateProgress') {
            updateProgress(request.current, request.total);
            showStatus(`🎵 処理中: ${request.current}/${request.total} - ${request.currentSong}`, 'info');
        } else if (request.action === 'showResult') {
            const { results } = request;
            const successRate = ((results.successful / results.total) * 100).toFixed(1);
            showStatus(`✅ 完了: ${results.successful}/${results.total}曲 (成功率: ${successRate}%)`, 'success');
        }
    });
});