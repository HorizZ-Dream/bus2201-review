# BUS2201 复习站

Lingnan University · Department of Finance — **BUS2201 Financial Management** 期末复习单页应用。

**在线地址：<https://horizz-dream.github.io/bus2201-review/>**

## 怎么用（考试导向）

1. **题型通关**（默认入口）：按 6 份 past paper 的题型顺序，28 个题型一路走。
   每型 = 一道真题讲解（英文 + 中文小字）+ 一道同类练习（自动判分）+ 下一型。
   不用先看理论、不用背公式，做完一型就知道这类题怎么下手。
   - Section A：6 个概念题型（TVM / 债券股票 / 资本预算 / 风险收益 / WACC / CSR）
   - Section B：22 个计算与论述题型（回收期、NPV、IRR、OCF、MACRS、组合风险、CAPM、WACC、CSR…）
2. **知识点**：8 个主题的要点、公式、例题（英文为主，中文辅助）。
3. **试卷**：6 份 past paper 逐小题拆解（Section A + B），带步骤与答案。
4. **刷题**：192 道原创题，自动判分，错题进错题本。
5. **闪卡 / 公式 / 工具 / 计划**：按需使用。

考试形式：3 小时、100 分 = Section A 10 道 MCQ（20 分）+ Section B 5 道综合题（80 分）；不允许财务计算器；数值 4 位小数、百分比 2 位小数。

## 内容

- 6 份 past paper：2023-24 S1/S2、2024-25 S1/S2、2025-26 S1/S2（其中 2023-24 S1 为扫描件）
- 8 个主题、26 节、44 条公式、25 个例题
- 192 道原创题、201 张闪卡
- 128 个 past paper 小题精解
- 28 个题型通关（每题带中文对照）

## 更新

```powershell
cd "D:\HarnessAI\work\BUS2201-复习网站"
node scripts\validate_content.cjs content
node build.cjs
node package_site.cjs
cd site
git add -A; git commit -m "update"; git push
```

## 说明

- past paper 版权归 Lingnan University 及课程教师所有；本站是个人复习用的改写、索引与原创练习，不复制原始 PDF。
- 学习记录只存在浏览器 localStorage（键名 `bus2201-review-v1`）。
- 考试日期在「计划」页可改（默认是占位）。