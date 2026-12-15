# Submission draft (not posted)

To be posted on [yongfu-li/eda-learning#65](https://github.com/yongfu-li/eda-learning/issues/65) only when the owner
decides to submit. Nothing has been posted.

---

**Global Routing - Lesson 05 · Z-shape pattern routing（Z 形模式布线）**

- 网站 / Site: https://su3037.github.io/global-routing-lesson05-z-pattern/ （English: `?lang=en`）
- 代码 / Code: https://github.com/Su3037/global-routing-lesson05-z-pattern
- 课件 / Slides: `site/slides/z-route-slides.zh.pdf`（另有英文版与可编辑 PPTX）

内容概要：

1. 讲义：GCell、格边、占用/容量/溢出；输入输出约定；(0,0)→(3,1) 的完整执行表；伪代码、正确性证明、复杂度（拐点 O(1)，路径 O(L)，全图溢出扫描 O(|E|)）。
2. 四部影片（中英各一）：科普（配乐）、精讲（旁白）、进阶（阅读片）、实验演示；影片中 12 个暂停提问，旁边有可操作的小实验。
3. 实验台：拖动端点、切换 HVH/VHV/L、向下取整与四舍五入、修改格边占用和容量、单步构造并高亮伪代码；四种模式在同一个冻结背景上比较溢出。
4. 8 个挑战、7 道自测、浏览器内 Python 练习（midpoint、z_route、path_to_edges、route_metrics、compare_patterns，35 个测试）。
5. 对源课程的几点说明（详见 `docs/source-audit.md`）：Python 用向下取整、浏览器 zRoute 用 Math.round，在 (0,0)→(3,1) 上竖段差一列；相邻两列时 Z 只有一个弯（(0,0)→(1,2)）；tiny_gr 的两端线网都对齐，Z 与 L 相同。

代码 MIT，内容 CC BY 4.0；示例改编自本课程（CC BY 4.0，003bcd4）。
