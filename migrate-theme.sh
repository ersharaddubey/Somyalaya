#!/bin/bash
cd client/src

apply() {
  grep -rl "$1" --include=\*.{jsx,tsx,js} . 2>/dev/null | xargs sed -i '' "s/$1/$2/g"
}

# Main accent
apply 'bg-\[#c0653a\]' 'bg-creamypeach-dark'
apply 'text-\[#c0653a\]' 'text-creamypeach-dark'
apply 'border-\[#c0653a\]' 'border-creamypeach-dark'
apply 'ring-\[#c0653a\]' 'ring-creamypeach-dark'

# Hover accent
apply 'bg-\[#a85732\]' 'bg-obsidianplum'
apply 'hover:bg-\[#a85732\]' 'hover:bg-obsidianplum'

# Gold accent
apply 'bg-\[#C9A96E\]' 'bg-creamypeach-dark'
apply 'text-\[#C9A96E\]' 'text-creamypeach-dark'
apply 'border-\[#C9A96E\]' 'border-creamypeach-dark'
apply 'focus:border-\[#C9A96E\]' 'focus:border-creamypeach-dark'

# Dark surfaces
for hex in '#0c0c0e' '#111112' '#1c1c21' '#151516' '#262628'; do
  apply "bg-\[$hex\]" 'bg-obsidianplum'
  apply "text-\[$hex\]" 'text-obsidianplum'
done

# Light backgrounds
for hex in '#f7f5f2' '#f8f9fa' '#fafafa' '#f3f4f6' '#FAFAF8'; do
  apply "bg-\[$hex\]" 'bg-babyblossom'
done

# Light borders
for hex in '#e5e0d8' '#ede9e3' '#e0ddd8' '#f0ede8' '#222'; do
  apply "border-\[$hex\]" 'border-onionwhite'
done

# Muted text
for hex in '#8a8078' '#b0a89e' '#999' '#888' '#aaa' '#bbb' '#666'; do
  apply "text-\[$hex\]" 'text-greycarmine'
done

# Dark text
apply 'text-\[#1a1714\]' 'text-obsidianplum'
apply 'text-\[#1a1a1a\]' 'text-obsidianplum'

# Stone scale
apply 'stone-50' 'babyblossom'
apply 'stone-100' 'onionwhite'
apply 'stone-200' 'onionwhite'
apply 'stone-300' 'onionwhite'
apply 'stone-400' 'greycarmine'
apply 'stone-500' 'greycarmine'
apply 'stone-600' 'greycarmine'
apply 'stone-700' 'obsidianplum'
apply 'stone-800' 'obsidianplum'
apply 'stone-900' 'obsidianplum'
apply 'stone-950' 'obsidianplum'

# Gray scale
apply 'gray-950' 'obsidianplum'
apply 'gray-900' 'obsidianplum'
apply 'gray-400' 'greycarmine'
apply 'gray-500' 'greycarmine'
apply 'gray-50' 'babyblossom'
apply 'gray-100' 'onionwhite'

# Orange family
apply 'orange-100' 'creamypeach'
apply 'orange-200' 'creamypeach'
apply 'orange-300' 'creamypeach'
apply 'orange-400' 'creamypeach-dark'
apply 'orange-500' 'creamypeach-dark'
apply 'orange-600' 'obsidianplum'

# Blue
apply 'text-blue-600' 'text-blueloneliness'
apply 'fill-blue-600' 'fill-blueloneliness'
apply 'border-blue-600' 'border-blueloneliness'

echo "✅ Theme migration done"
