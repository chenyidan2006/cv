# 陈一丹 · 电子信息工程作品集

手动维护先看 [维护说明.md](维护说明.md)。常改的照片、岗位资料、图注和 PDF 位置已有中文注释。

打开 index.html。静态网站支持本地浏览和 GitHub Pages 的 /cv/ 子路径，使用相对链接，无需安装依赖。保留 .nojekyll 和完整 assets 目录。

## 按岗位投递

首页点击岗位可切换开场、项目次序、项目摘要、详情阅读顺序和 PDF。点击“全部”恢复通用版。服务器上使用“复制方向链接”，离线单文件版使用“保存此方向网页”。在单文件版中，生成的文件保留其他方向入口，默认打开已选方向。

| 岗位 | 首页入口 |
| --- | --- |
| 信号算法 | index.html?role=algorithm |
| 全栈开发 | index.html?role=fullstack |
| 机器人 | index.html?role=robotics |
| FPGA | index.html?role=fpga |
| 硬件 | index.html?role=hardware |
| 计算机视觉 | index.html?role=vision |

详情链接也可以携带方向，如 smi.html?role=algorithm#template-test。PDF 中的作品集链接使用 https://chenyidan2006.github.io/cv/ ，发布到其他地址时应同步修改链接。

## 文件

- 首页 index.html 与 home.html 内容一致。smi.html 与 smi-engineering.html 保留相同项目的两个入口。
- fpga.html、road-recognition.html、vision-tracking.html 包含仿真与实拍、巡线偏差演示、视觉学习路线。
- coursework.html 和 engineering.html 收录课程实验和工程笔记。
- studio.js 的 profiles 定义方向和阅读次序。studio.css 管理深浅主题和响应式布局。
- assets/previews 存放预览图，点击放大加载 assets 下的原图。首页各项目支持点选缩略图、方向键和滑动切换。
- assets/chen-yidan-resume.pdf 是通用版，带方向后缀的六份 PDF 对应各岗位。公开版本仅提供邮箱联系方式。

## 实验说明

波形对照表为同人同日的留一记录实验。巡线示例用国赛脚本直道参数和演示坐标计算。计算器交互用于演示输入逻辑，真实项目证据包括仿真波形和板上照片。

## 详细简历与微光网页版

通用 PDF 与六份岗位 PDF 均为两页。按岗位调整项目次序和技术细节，正文包含职责、方案、排查与验证结果，公开联系方式使用邮箱。微光项目页和首页提供 https://littlelightsmi.cn 产品入口，PDF 内的项目标题、作品集和微光链接均可点击。
