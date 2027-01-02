// script.js
document.addEventListener("DOMContentLoaded", () => {
  // カテゴリ定義（一覧のタグ・アクセントカラー・絞り込みに使用）
  const CATEGORY_CONFIG = {
    vocab: {
      label: "単語学習",
      icon: "📖",
      color: "#10b981",
      bg: "#ecfdf5",
      text: "#047857",
    },
    conversation: {
      label: "会話・発音",
      icon: "💬",
      color: "#3b82f6",
      bg: "#eff6ff",
      text: "#1d4ed8",
    },
    quiz: {
      label: "クイズ・文法",
      icon: "📝",
      color: "#f59e0b",
      bg: "#fffbeb",
      text: "#b45309",
    },
    culture: {
      label: "文化・エンタメ",
      icon: "🎵",
      color: "#ec4899",
      bg: "#fdf2f8",
      text: "#be185d",
    },
    ai: {
      label: "AI学習",
      icon: "🤖",
      color: "#8b5cf6",
      bg: "#f5f3ff",
      text: "#6d28d9",
    },
    other: {
      label: "学習アプリ",
      icon: "📱",
      color: "#64748b",
      bg: "#f1f5f9",
      text: "#334155",
    },
  };

  // ----- ここから編集してください -----
  // 各アプリの情報を記述します。
  // id: HTML要素のIDやURLハッシュとして使用 (ユニークな英数字の文字列にしてください)
  // name: アプリの正式名称
  // category: カテゴリキー ("vocab" / "conversation" / "quiz" / "culture" / "ai" / 省略時は "other")
  // summary: 一覧画面に表示する短い概要（省略した場合は description が使われます）
  // description: 詳細画面に表示するアプリの紹介文
  // thumbnailIndex: 一覧サムネイルに使う images の番号（0始まり・省略時は 0。1枚目以外を使いたいときだけ指定）
  // images: 詳細画面に表示する画像の配列。各画像は { src: "画像のパス", caption: "画像の説明文" } の形式です。
  //         画像パスは "images/ファイル名.png" のように指定します。
  // appUrl: アプリへジャンプするためのURL
  const appsData = [
    {
      id: "chinese-conversation-master",
      name: "App①教科書の会話文",
      category: "conversation",
      summary:
        "各課の会話文を確認し、中国語の音声を聴きながら学習できるアプリです。",
      description:
        "各課の会話文が各ページに掲載されており、それぞれ音声の確認ができます。",
      images: [
        {
          src: "images/本文初期画面.jpg",
          caption:
            "先頭のレッスンの内容が選択されています。学びたいレッスンを選択できます。中国語の文章をクリックすると中国語の音色が流れます。　上部の単語をクリックすれば単語カードアプリにジャンプします。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbzNqUAp0Ab9C6imG-U2NpVf-5T8nmXfhWu-xJkMCMOAstnLQbWf95QDrZM7hxxoDbnM/exec",
    },
    {
      id: "tango-trainer",
      name: "App②単語カード",
      category: "vocab",
      summary:
        "日本語→中国語・ピンインの単語カード学習。音声確認・辞書検索・ピンイン入力問題に対応。",
      description:
        "「日本語」ー＞「中国語・ピンイン」の順に、単語カード形式で新出語句が次々と表示され、同時に音声の確認ができます。検索欄で単語を検索することも可能です(電子辞書機能)。「ピンイン入力」にチェックを入れると、ピンインで中国語を入力する問題形式になります。",
      images: [
        {
          src: "images/単語初期画面.jpg",
          caption: "初期画面　下一个をクリックすれば問題が表示されます。",
        },
        {
          src: "images/単語カード1.jpg",
          caption:
            "日本語が表示されます。　下一个をクリックすれば日本語に対応する中国語が表示されます。",
        },
        {
          src: "images/単語カード2.jpg",
          caption: "中国語が表示されると同時に中国語の音声が流れます。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbz0IhZ9xWXwJMPgbMRjBjjWq9zmc1RvjXAZ_cL_ResBLzTtZbEtJAKGCHkPSEkj-g/exec",
    },
    {
      id: "newtango-trainer",
      name: "App➂新単語カード",
      category: "vocab",
      summary:
        "表裏切替・レッスン一覧・全課検索・My単語帳機能を備えた多機能な単語カードアプリ。",
      description:
        "単語学習画面は、主に以下の3つのエリアに分かれています。上部メニュー: 「テストモードへ」の切り替え、レッスン選択、一覧表示。中央「カード」画面: 単語の学習エリア。下部メニュー: 「学習」「My帳」「検索」「登録」の主要機能。　このアプリは艾老师がAIと相談して作られました。",
      images: [
        {
          src: "images/新単語初期画面.jpg",
          caption:
            "初期画面　先頭のレッスンの日本語訳がカード形式で表示されます。カードの表を日本語訳にするか中国語にするかの選択もできます",
        },
        {
          src: "images/新単語一覧.jpg",
          caption:
            "一覧ボタンをクリックすれば、その課で学習する単語一覧が表示されます。個々の単語の右端に表示されている☆マークをクリックすればMy単語帳に登録できます",
        },
        {
          src: "images/新単語検索.jpg",
          caption:
            "検索ボタンをクリックすれば、すべてのレッスンの単語が研削できます。検索文字列が日本語、中国語、ピンインの一部と合致すれば表示されます。",
        },
        {
          src: "images/新単語my単語帳.jpg",
          caption:
            "下部メニューの「My帳」をクリックすれば、登録されているMy単語帳が表示されます。フラッシュカード形式と、一覧形式で表示できます。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbxnL-p8vg_0bOWnz7A-S2Qfp3atAPzwZcOP66exqwff_4ic9pI1QOVxocyd5tmCfjaXxA/exec",
    },
    {
      id: "sentence-builder",
      name: "App④トレーニングクイズ（4択問題）",
      category: "quiz",
      summary:
        "各課の学習内容を4択クイズで復習。AI作成の画像・スライド・音声解説も見られます。",
      description:
        "各々の課で学習したことを4択問題のクイズ形式で表示するアプリです。",
      images: [
        {
          src: "images/四択初期画面.jpg",
          caption:
            "クイズ一覧画面が表示されます。学習したいレッスンを選んでタップしましょう。",
        },
        {
          src: "images/四択問題表示.jpg",
          caption:
            "問題が表示されて、それに対する解答が表示されます。正しいものを選択してタップする。画面の上部にはAIが作成した画像、スライド、音声解説にアクセスするためのボタンがあります。クリックしてみましょう。",
        },
      ],
      appUrl: "https://hidekitakazawa.github.io/youzhongguo4Taku/",
    },
    {
      id: "omakenochizuapp",
      name: "App⑤中国地図",
      category: "culture",
      summary:
        "中国各地の省の情報を地図から学べ、関連するYouTube動画へも移動できるアプリです。",
      description:
        "中国大陸について学習するアプリです。中国各地の情報はAIから得ています。関連するyoutubeにジャンプする機能もあります。",
      images: [
        {
          src: "images/紹介画像１.jpg",
          caption:
            "アプリの初期画面です。いろいろな省の情報を見ることができます。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbye75vr_sq9t0qbGTN5fxnvWIl3v4vpQObWKv4rKMYOMQNGfkNU_DJ1lL266JgkaQji7w/exec",
    },
    {
      id: "cyuugokugobunnpou4taku",
      name: "App⑥中国文法4択",
      category: "quiz",
      summary:
        "中国語の文法を4択問題で学習でき、理解を助ける画像やスライドも確認できます。",
      description:
        "中国語の文法知識を4択問題で学習するアプリです。艾老师がnotebookLMというAIを利用して作られました。文法の理解を助ける画像、スライドを見る機能もあります。",
      images: [
        {
          src: "images/文法アプリ初期画面.jpg",
          caption: "アプリの初期画面です。学習する文法の課題を選択します。",
        },
        {
          src: "images/連動文.jpg",
          caption:
            "連動文を選んだ時の画面です。4択問題を楽しむことができます。上部に、画像、スライドのボタンがあります。",
        },
        {
          src: "images/連動文画像.jpg",
          caption: "画像ボタンをクリックしたときに表示されます。",
        },
      ],
      appUrl: "https://tamagenai.github.io/YUFA/",
    },
    {
      id: "ziyouShuShuo",
      name: "App⑦自由说中文",
      category: "conversation",
      summary:
        "入力した中国語の発音を聴いてから音声入力で発音チェック＆練習記録をコピーできるアプリ。",
      description:
        "気になる中国語の文章を正しく発音できるかチェックするアプリです。中国語文章を入力して、何回も発音を聞きましょう。その後、中国語の発音練習に進みます。自分の勉強の記録をクリップボードにコピーする機能もあります。",
      images: [
        {
          src: "images/自由说说初期画面.jpg",
          caption: "アプリの初期画面です。",
        },
        {
          src: "images/自由说说音声入力1.jpg",
          caption:
            "聞くボタンで、音声を聞きます。音声入力ボタンをクリックすると、入力モードになり、音声入力ができます。ボタンの背景色は赤に変わり、レコード中と表示されます。",
        },
        {
          src: "images/自由说说音声入力２.jpg",
          caption: "音声入力が終われば、判定結果が表示されます。",
        },
      ],
      appUrl: "https://hidekitakazawa.github.io/htCyonwenVoiceIn/",
    },
    {
      id: "youZhongguohuihua",
      name: "App⑧游中国会话",
      category: "conversation",
      summary:
        "各課の会話文の音声確認に加え、音声入力による発音評価と練習記録のコピーができます。",
      description:
        "各課の会話文が各ページに掲載されており、それぞれ音声の確認ができます。",
      images: [
        {
          src: "images/会話初期画面.jpg",
          caption:
            "先頭のレッスンの内容が選択されています。学びたいレッスンを選択できます。中国語の文章をクリックすると中国語の音色が流れます。",
        },
        {
          src: "images/会話音声入力.jpg",
          caption:
            "PRACTICEボタンをクリックすると音声入力モードになります。例文を音声入力するとあなたの発音を評価してくれます。上部の音声入力練習記録をコピー　ボタンをキリックするとクリップボードに練習記録をコピーできます。",
        },
      ],
      appUrl: "https://hidekitakazawa.github.io/youZhongguoHuihua/",
    },
    {
      id: "zhongwenshengcilocal",
      name: "App⑨中文生词·Local",
      category: "vocab",
      summary:
        "撮影した写真からAI解析で自分専用の単語帳を作成。音声再生やフラッシュカード学習に対応。",
      description:
        "·自分専用の単語帳を作ることができます。　スマホで撮影した画像を読み込ませて、画像を解析して中国語単語ピンイン、日本語訳、例文3種類を作成します。",
      images: [
        {
          src: "images/中文生词初期画面.jpg",
          caption:
            "自分専用の単語帳が一覧表示されます。フラッシュカードを選択しての学習もできます。単語はそれぞれ、中国語の音声を聞くこと、クリップボードにコピーする機能、お気に入りに登録する機能、削除する機能を持ちます。",
        },
        {
          src: "images/中文生词画像.jpg",
          caption:
            "覚えたい単語を手書きで書いたものをスマホで撮った一例です。この例では、中国語の単語以外に、ピンイン、日本語訳も書かれていますが、中国語の単語だけでもOKです。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbx-614QPKxJUBombiqPoSHJkhSJouS2yVxPpAcAJvzQl5aS97g01Deljgsrcd4O8qZ9Jw/exec",
    },
    {
      id: "zhongwenge",
      name: "App⑩中国歌",
      category: "culture",
      summary:
        "中国の歌をYouTubeで楽しみながら、歌で使われている中国語の単語を学習できるアプリです。",
      description:
        "中国語の語彙を増やしたい。中国の歌は良い教材だ。youtubeで歌を楽しむ機能と、歌で使用されている中国語の単語を学習する機能があります。",
      images: [
        {
          src: "images/中国歌初期画面.jpg",
          caption: "登録されている歌が一覧表示されています。",
        },
        {
          src: "images/中国歌YouTube.jpg",
          caption:
            "Youtubeで歌を聴く　ボタンを押せばYoutubeにジャンプします。アプリ管理者が選んだ歌のYoutube動画が表示されます。もっと良いものがあれば、アプリ管理者に知らせてください。",
        },
        {
          src: "images/中国歌単語.jpg",
          caption: "歌で使われている中国語の単語を学習できます。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbzaGelc5EgAuk9Ufeazjg-KANsjojx8cRkuZnbhIzRG8DPpItLNADgcg1pKBYIc9lneaw/exec",
    },
    {
      id: "zhongwentangshi",
      name: "App⑪中国漢詩",
      category: "culture",
      summary:
        "唐詩三百首のピンイン付き全文表示・AIによる感情豊かな朗読・単語学習ができるアプリです。",
      description:
        "中国の小学生が暗記するという唐诗三百首を僕らも暗記して中国語の語彙を増やしたい。",
      images: [
        {
          src: "images/漢詩初期画面.jpg",
          caption:
            "登録されている漢詩が一覧表示されています。登録されている詩人の一覧機能もあります。",
        },
        {
          src: "images/漢詩全文.jpg",
          caption:
            "一覧から詩を選択すると漢詩の全文がピンイン付きで表示されます。読み込んで再生のボタンを押すと感情豊かにAIが漢詩を読み上げてくれます。",
        },
        {
          src: "images/漢詩単語.jpg",
          caption: "漢詩で使われている中国語の単語を学習できます。",
        },
      ],
      appUrl:
        "https://script.google.com/macros/s/AKfycbw8vpr_Xw4OLbfOixENv0W4ClTbAmBJHv2yKnIcu7iHgkSYK0DW8nXqIrmr7DoT2tI/exec",
    },
    {
      id: "deepseekKaiwa",
      name: "App⑫AIと中国語会話",
      category: "ai",
      thumbnailIndex: 1, // 1枚目はログイン画面のため2枚目を使用
      summary: "様々なテーマでAIと中国語の会話を楽しめます。",
      description:
        "本物の中国人と会話する前に度胸をつけるのにうってつけです。AI相手だから間違えても恥ずかしくありません。",
      images: [
        {
          src: "images/deepseek会話ログイン.png",
          caption:
            "艾老师から連絡があったライセンスキーを入力してください。ライセンスキーはアプリ利用者のブラウザに記憶されるので、次回以降は不要です。",
        },
        {
          src: "images/deepseek会話１.png",
          caption:
            "最初にAIがあなたに話しかけます。あなたは返答を、文字入力か音声入力で返すことができます。会話を終わる時は　结束　と入力してください。",
        },
        {
          src: "images/deepseek会話終わり.png",
          caption:
            "AIがあなたの会話を評価してくれます。また評価結果はクリップボードにコピーできます。",
        },
      ],
      appUrl: "https://tamagenai.github.io/AIdeepseek2go/",
    },
    {
      id: "deepseekSyasinSakubun",
      name: "App⑬写真で中国語学習",
      category: "ai",
      summary:
        "ユーザーが写真を投稿します。AIが写真を解析して写真の中の事物の名称を中国語で教えてくれます。写真の内容をAIが作文で示します。ユーザーの写真に対する作文をAIが添削してくれます。",
      description: "投稿した写真は、中国語の学習仲間と共有されます。",
      images: [
        {
          src: "images/作文初期画面.jpg",
          caption:
            "学習仲間が投稿した最新の写真が表示されています。他の写真を見たいときはDRIVEから選択をクリックします。",
        },
        {
          src: "images/作文単語一覧.jpg",
          caption:
            "AIが写真を解析して、中国語の単語、ピンイン、日本語訳、例文を作成してくれます。もちろん中国語の音声確認もできます。中国語の単語のお気に入り機能もあります。",
        },
        {
          src: "images/作文添削.jpg",
          caption:
            "あなたが写真に関して作成した中国語の作文をAIに添削してもらえます。",
        },
        {
          src: "images/作文模範.jpg",
          caption: "写真に関するAIの模範作文を見ることができます。",
        },
      ],
      appUrl: "https://tamagenai.github.io/AIDeepseekSAKUBUN/",
    },
    {
      id: "aiCalendar", // 例: アプリ4のID
      name: "App⑭カレンダーアプリ",
      category: "culture",
      summary: "旧暦の月日を入力すると、干支、二十四節気、月齢、旧暦の月日が表示されます。",
      description:
        "中華人民共和個の旧暦を学習するアプリです。旧暦の月日を入力すると、干支、二十四節気、月齢、旧暦の月日が表示されます。旧暦の月日を入力することで、干支、二十四節気、月齢が表示されます。",
      images: [
        {
          src: "images/aiCalendar.png",
          caption: "アプリの初期画面です。",
        },
       
      ],
      appUrl: "https://hidekitakazawa.github.io/aiCalendar/",
    },
  ];
  // ----- ここまで編集してください -----

  const appCountElement = document.getElementById("app-count");
  const overviewView = document.getElementById("app-overview-view");
  const categoryFilterContainer = document.getElementById("category-filter");
  const overviewGrid = document.getElementById("app-overview-grid");
  const detailView = document.getElementById("app-detail-view");
  const detailContainer = document.getElementById("app-detail-container");

  if (!overviewView || !overviewGrid || !detailView || !detailContainer) {
    console.error("Error: Required app containers were not found in HTML.");
    return;
  }

  // ヘッダーに現在のアプリ件数を自動反映
  if (appCountElement) {
    appCountElement.textContent = `(${appsData.length}種)`;
  }

  let savedOverviewScrollY = 0;
  let activeCategory = "all";

  function getCategoryMeta(categoryKey) {
    return CATEGORY_CONFIG[categoryKey] || CATEGORY_CONFIG.other;
  }

  function applyCategoryTheme(element, categoryMeta) {
    element.style.setProperty("--cat-color", categoryMeta.color);
    element.style.setProperty("--cat-bg", categoryMeta.bg);
    element.style.setProperty("--cat-text", categoryMeta.text);
  }

  // サムネイル画像パスを取得（thumbnail > images[thumbnailIndex] > images[0]）
  function getThumbnailSrc(appData) {
    if (appData.thumbnail) return appData.thumbnail;
    if (!appData.images || appData.images.length === 0) return "";
    const idx =
      typeof appData.thumbnailIndex === "number" &&
      appData.thumbnailIndex >= 0 &&
      appData.thumbnailIndex < appData.images.length
        ? appData.thumbnailIndex
        : 0;
    return appData.images[idx].src || "";
  }

  // iPhoneでの動作を考慮した外部アプリ遷移ヘルパー
  function openAppUrl(event, url) {
    event.preventDefault();
    const newWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (
      !newWindow ||
      newWindow.closed ||
      typeof newWindow.closed === "undefined"
    ) {
      window.location.href = url;
    }
  }

  function createCategoryBadge(categoryMeta) {
    const badge = document.createElement("span");
    badge.className = "category-badge";
    badge.textContent = `${categoryMeta.icon} ${categoryMeta.label}`;
    return badge;
  }

  // カテゴリ絞り込みボタンを生成
  function renderCategoryFilter() {
    if (!categoryFilterContainer) return;
    categoryFilterContainer.innerHTML = "";

    const counts = {};
    appsData.forEach((app) => {
      const key = app.category && CATEGORY_CONFIG[app.category] ? app.category : "other";
      counts[key] = (counts[key] || 0) + 1;
    });

    const filterItems = [
      { key: "all", label: "すべて", icon: "✨", color: "#6d4aff", count: appsData.length },
    ];
    Object.keys(CATEGORY_CONFIG).forEach((key) => {
      if (counts[key]) {
        const meta = CATEGORY_CONFIG[key];
        filterItems.push({
          key,
          label: meta.label,
          icon: meta.icon,
          color: meta.color,
          count: counts[key],
        });
      }
    });

    filterItems.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        item.key === activeCategory
          ? "category-filter-btn is-active"
          : "category-filter-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", item.key === activeCategory ? "true" : "false");
      btn.style.setProperty("--filter-color", item.color);

      const labelSpan = document.createElement("span");
      labelSpan.textContent = `${item.icon} ${item.label}`;
      btn.appendChild(labelSpan);

      const countSpan = document.createElement("span");
      countSpan.className = "category-filter-count";
      countSpan.textContent = `(${item.count})`;
      btn.appendChild(countSpan);

      btn.addEventListener("click", () => {
        activeCategory = item.key;
        renderCategoryFilter();
        renderOverview();
      });

      categoryFilterContainer.appendChild(btn);
    });
  }

  // 一覧カードを生成
  function createAppOverviewCard(appData) {
    const categoryMeta = getCategoryMeta(appData.category);
    const card = document.createElement("article");
    card.className = "app-overview-card";
    applyCategoryTheme(card, categoryMeta);

    const body = document.createElement("div");
    body.className = "overview-card-body";

    // 左側: ミニサムネイル（クリックで詳細表示へ）
    const thumbBtn = document.createElement("button");
    thumbBtn.type = "button";
    thumbBtn.className = "overview-card-thumb-btn";
    thumbBtn.title = `「${appData.name}」の詳細を見る`;
    thumbBtn.setAttribute("aria-label", `${appData.name}の詳細を見る`);

    const thumbSrc = getThumbnailSrc(appData);
    if (thumbSrc) {
      const thumbImg = document.createElement("img");
      thumbImg.className = "overview-card-thumb";
      thumbImg.src = thumbSrc;
      thumbImg.alt = `${appData.name}の画面イメージ`;
      thumbImg.loading = "lazy";
      thumbImg.decoding = "async";
      thumbBtn.appendChild(thumbImg);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "overview-card-thumb-fallback";
      fallback.textContent = categoryMeta.icon;
      thumbBtn.appendChild(fallback);
    }

    thumbBtn.addEventListener("click", () => {
      savedOverviewScrollY = window.scrollY;
      navigateToDetail(appData.id);
    });
    body.appendChild(thumbBtn);

    // 右側: カテゴリタグ＋タイトルリンク＋概要
    const content = document.createElement("div");
    content.className = "overview-card-content";
    content.appendChild(createCategoryBadge(categoryMeta));

    const title = document.createElement("h2");
    title.className = "overview-card-title";

    const titleLink = document.createElement("a");
    titleLink.className = "overview-card-title-link";
    titleLink.href = appData.appUrl;
    titleLink.target = "_blank";
    titleLink.rel = "noopener noreferrer";
    titleLink.textContent = appData.name;
    titleLink.title = `「${appData.name}」を開く`;

    const externalIcon = document.createElement("span");
    externalIcon.className = "external-icon";
    externalIcon.setAttribute("aria-hidden", "true");
    externalIcon.textContent = "↗";
    titleLink.appendChild(externalIcon);

    titleLink.addEventListener("click", (event) =>
      openAppUrl(event, appData.appUrl),
    );
    title.appendChild(titleLink);
    content.appendChild(title);

    const summary = document.createElement("p");
    summary.className = "overview-card-summary";
    summary.textContent = appData.summary || appData.description;
    content.appendChild(summary);

    body.appendChild(content);
    card.appendChild(body);

    // 下部: アクションボタン
    const actions = document.createElement("div");
    actions.className = "overview-card-actions";

    const detailButton = document.createElement("button");
    detailButton.type = "button";
    detailButton.className = "btn btn-detail";
    detailButton.textContent = "詳細を見る";
    detailButton.addEventListener("click", () => {
      savedOverviewScrollY = window.scrollY;
      navigateToDetail(appData.id);
    });
    actions.appendChild(detailButton);

    const launchLink = document.createElement("a");
    launchLink.className = "btn btn-launch";
    launchLink.href = appData.appUrl;
    launchLink.target = "_blank";
    launchLink.rel = "noopener noreferrer";
    launchLink.textContent = "アプリを開く ↗";
    launchLink.addEventListener("click", (event) =>
      openAppUrl(event, appData.appUrl),
    );
    actions.appendChild(launchLink);

    card.appendChild(actions);
    return card;
  }

  // 一覧ビューを描画
  function renderOverview() {
    overviewGrid.innerHTML = "";
    const filteredApps =
      activeCategory === "all"
        ? appsData
        : appsData.filter((app) => {
            const key =
              app.category && CATEGORY_CONFIG[app.category]
                ? app.category
                : "other";
            return key === activeCategory;
          });

    filteredApps.forEach((appData) => {
      overviewGrid.appendChild(createAppOverviewCard(appData));
    });
  }

  // 詳細ビュー用のナビゲーションバー（一覧へ戻る＋前後アプリ移動）を生成
  function createDetailNavBar(appIndex, isBottom = false) {
    const nav = document.createElement("div");
    nav.className = isBottom
      ? "detail-nav-bar detail-nav-bar--bottom"
      : "detail-nav-bar";

    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "btn btn-back";
    backButton.textContent = "← 一覧に戻る";
    backButton.addEventListener("click", navigateToOverview);
    nav.appendChild(backButton);

    const pager = document.createElement("div");
    pager.className = "detail-pager";

    const prevAppBtn = document.createElement("button");
    prevAppBtn.type = "button";
    prevAppBtn.className = "btn btn-pager";
    prevAppBtn.textContent = "◀ 前のアプリ";
    prevAppBtn.disabled = appIndex <= 0;
    if (appIndex > 0) {
      prevAppBtn.addEventListener("click", () => {
        navigateToDetail(appsData[appIndex - 1].id);
      });
    }

    const nextAppBtn = document.createElement("button");
    nextAppBtn.type = "button";
    nextAppBtn.className = "btn btn-pager";
    nextAppBtn.textContent = "次のアプリ ▶";
    nextAppBtn.disabled = appIndex >= appsData.length - 1;
    if (appIndex < appsData.length - 1) {
      nextAppBtn.addEventListener("click", () => {
        navigateToDetail(appsData[appIndex + 1].id);
      });
    }

    pager.appendChild(prevAppBtn);
    pager.appendChild(nextAppBtn);
    nav.appendChild(pager);

    return nav;
  }

  // 既存のアプリ詳細紹介要素を生成
  function createAppShowcaseElement(appData) {
    const categoryMeta = getCategoryMeta(appData.category);
    const item = document.createElement("div");
    item.className = "app-showcase-item";
    item.id = `${appData.id}-showcase`;
    applyCategoryTheme(item, categoryMeta);

    item.appendChild(createCategoryBadge(categoryMeta));

    const nameElement = document.createElement("h2");
    nameElement.className = "app-name";
    nameElement.textContent = appData.name;
    item.appendChild(nameElement);

    const descriptionElement = document.createElement("p");
    descriptionElement.className = "app-description";
    descriptionElement.textContent = appData.description;
    item.appendChild(descriptionElement);

    const sliderElement = document.createElement("div");
    sliderElement.className = "image-slider";

    const imageContainer = document.createElement("div");
    imageContainer.className = "image-container";
    const imageElement = document.createElement("img");
    imageElement.className = "slider-image";
    imageElement.alt = `${appData.name} screenshot`;
    imageContainer.appendChild(imageElement);
    sliderElement.appendChild(imageContainer);

    const captionElement = document.createElement("p");
    captionElement.className = "image-caption";
    sliderElement.appendChild(captionElement);

    const controlsElement = document.createElement("div");
    controlsElement.className = "slider-controls";
    const prevButton = document.createElement("button");
    prevButton.type = "button";
    prevButton.className = "prev-btn";
    prevButton.textContent = "◀ Back";

    const counterElement = document.createElement("span");
    counterElement.className = "slider-counter";

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "next-btn";
    nextButton.textContent = "Next ▶";

    controlsElement.appendChild(prevButton);
    controlsElement.appendChild(counterElement);
    controlsElement.appendChild(nextButton);
    sliderElement.appendChild(controlsElement);

    item.appendChild(sliderElement);

    const linkWrapper = document.createElement("div");
    linkWrapper.className = "app-link-wrapper";
    const linkElement = document.createElement("a");
    linkElement.className = "app-link";
    linkElement.href = appData.appUrl;
    linkElement.target = "_blank";
    linkElement.rel = "noopener noreferrer";
    linkElement.textContent = `「${appData.name}」へ ↗`;
    linkElement.addEventListener("click", (event) =>
      openAppUrl(event, appData.appUrl),
    );
    linkWrapper.appendChild(linkElement);
    item.appendChild(linkWrapper);

    // スライダーの状態とロジック
    let currentImageIndex = 0;

    function updateSliderDisplay() {
      if (!appData.images || appData.images.length === 0) {
        imageContainer.innerHTML =
          '<p style="padding: 20px; color: #777;">このアプリの画像はまだありません。</p>';
        captionElement.textContent = "";
        controlsElement.style.display = "none";
        return;
      }

      imageElement.style.display = "block";
      const currentImage = appData.images[currentImageIndex];
      imageElement.src = currentImage.src;
      imageElement.alt =
        currentImage.caption ||
        `${appData.name} screen ${currentImageIndex + 1}`;
      captionElement.textContent = currentImage.caption || "";

      if (appData.images.length <= 1) {
        controlsElement.style.display = "none";
      } else {
        controlsElement.style.display = "flex";
        counterElement.textContent = `${currentImageIndex + 1} / ${appData.images.length}`;
        prevButton.disabled = currentImageIndex === 0;
        nextButton.disabled = currentImageIndex === appData.images.length - 1;
      }
    }

    prevButton.addEventListener("click", () => {
      if (currentImageIndex > 0) {
        currentImageIndex--;
        updateSliderDisplay();
      }
    });

    nextButton.addEventListener("click", () => {
      if (currentImageIndex < appData.images.length - 1) {
        currentImageIndex++;
        updateSliderDisplay();
      }
    });

    // スワイプ機能
    let touchStartX = 0;
    let touchEndX = 0;
    const swipeThreshold = 50;

    imageContainer.addEventListener(
      "touchstart",
      (e) => {
        if (!appData.images || appData.images.length <= 1) return;
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true },
    );

    imageContainer.addEventListener("touchend", (e) => {
      if (!appData.images || appData.images.length <= 1) return;
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    });

    function handleSwipe() {
      const swipeDistance = touchEndX - touchStartX;
      if (Math.abs(swipeDistance) >= swipeThreshold) {
        if (swipeDistance < 0) {
          if (currentImageIndex < appData.images.length - 1) {
            currentImageIndex++;
          }
        } else {
          if (currentImageIndex > 0) {
            currentImageIndex--;
          }
        }
        updateSliderDisplay();
      }
    }

    updateSliderDisplay();
    return item;
  }

  // 一覧ビューを表示
  function showOverviewView() {
    detailView.hidden = true;
    overviewView.hidden = false;
    window.scrollTo({ top: savedOverviewScrollY, behavior: "auto" });
  }

  // 指定アプリの詳細ビューを表示
  function showDetailView(appId) {
    const appIndex = appsData.findIndex((app) => app.id === appId);
    if (appIndex === -1) {
      showOverviewView();
      return;
    }

    const appData = appsData[appIndex];
    detailContainer.innerHTML = "";
    detailContainer.appendChild(createDetailNavBar(appIndex, false));
    detailContainer.appendChild(createAppShowcaseElement(appData));
    detailContainer.appendChild(createDetailNavBar(appIndex, true));

    overviewView.hidden = true;
    detailView.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // ハッシュ更新による遷移
  function navigateToDetail(appId) {
    const targetHash = `#detail/${encodeURIComponent(appId)}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      showDetailView(appId);
    }
  }

  function navigateToOverview() {
    if (window.location.hash) {
      try {
        history.pushState(
          null,
          "",
          window.location.pathname + window.location.search,
        );
        syncViewFromHash();
      } catch (_err) {
        window.location.hash = "";
      }
    } else {
      showOverviewView();
    }
  }

  function syncViewFromHash() {
    const hash = window.location.hash || "";
    const match = hash.match(/^#detail\/(.+)$/);
    if (match) {
      const appId = decodeURIComponent(match[1]);
      showDetailView(appId);
    } else {
      showOverviewView();
    }
  }

  // 初期描画と履歴イベントの登録
  renderCategoryFilter();
  renderOverview();
  window.addEventListener("hashchange", syncViewFromHash);
  window.addEventListener("popstate", syncViewFromHash);
  syncViewFromHash();
});
