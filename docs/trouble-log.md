# つまずき
- テーマがなかなか決まらなかった。案を何度か出し直し、「できた」を貯めるアプリに決めた
- 土台づくりで、指定していない Cache Components と Partial Prefetching が有効になっていた（画面を作る前に外すことにした）
- インストール時に peer dependency の警告が3件出た（原因を確認中）
- 上の原因：eslint-config-next が使う3つのプラグイン（import／jsx-a11y／react）が ESLint 10 に未対応だった。ESLint を9系に下げて警告は消えた（代わりに9系のサポート終了の警告が出る）
- 【あとで見直す】ESLint 9系はサポート終了。上の3つのプラグインが10系に対応したら、ESLint を10系に上げ直す
