# Spine 4.0 for Egret

白鹭用 spine 4.0 库，如需换成其他版本的 spine，使用官方 ts 库，自行替换 src 中的代码。

## 示例项目

示例仓库地址：[https://github.com/tadazly/egret-spine-demo](https://github.com/tadazly/egret-spine-demo)

在线[预览点这里](https://tadazly.github.io/egret-spine-demo/)

## 项目结构

基于egret项目只保留编译要用的文件，只需关注源码`src`与输出`output`目录即可。

```
output/             # 编译好的库和声明文件，放在你的项目中加载
    |- spine.d.ts
    |- spine.js
    |- spine.min.js
src/
    |- egret/       # 👈与egret相关的代码都在这个目录
    |- spine/       # spine 官方 ts 库，换其他版本改这里的就行
```

## 编译方式

修改 `egretProperties.json` 中的引擎为你的本地版本。

在项目目录下执行：

```bash
egret build
```