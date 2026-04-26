/**
 * FilePath    : highlightjs-m\tests\index.test.ts
 * Author      : jiaopengzi
 * Blog        : https://jiaopengzi.com
 * Copyright   : Copyright (c) 2026 by jiaopengzi, All Rights Reserved.
 * Description : 使用 Vite Plus 的测试框架对 highlightjs-m 进行单元测试,
 * 验证其正确导出语言定义工厂函数, 能正确高亮代表性的 Power Query M 语法,
 * 并确保关键字保持大小写敏感.
 */

import hljs from "highlight.js/lib/core"
import { expect, test } from "vite-plus/test"
import powerQueryM from "../src/index.ts"

/**
 * 注册测试语言并执行高亮, 避免各个用例重复样板代码.
 * @param languageName 本次测试专用的 highlight.js 语言名称.
 * @param source 待高亮的 Power Query M 源码片段.
 * @returns 返回 highlight.js 的高亮结果对象.
 * @throws 不主动抛出错误, 但如果语言注册或语法定义异常, 测试会由断言失败体现.
 */
function highlight(languageName: string, source: string) {
    hljs.registerLanguage(languageName, powerQueryM)

    return hljs.highlight(source, { language: languageName })
}

test("exports a standard highlight.js language factory", () => {
    const language = powerQueryM(hljs)

    expect(typeof powerQueryM).toBe("function")
    expect(language.name).toBe("Power Query M")
    expect(language.case_insensitive).toBe(false)
    expect(language.contains.length).toBeGreaterThan(0)
})

test("highlights representative M expressions", () => {
    const result = highlight(
        "m-representative-syntax-test",
        'let Source = #date(2024, 12, 31), Added = each if [Amount] > 100.5e+1 then try #"Net Sales" otherwise null else #date(2020, 1, 1) in Added // tail note',
    )

    expect(result.language).toBe("m-representative-syntax-test")
    expect(result.value).toContain('<span class="hljs-keyword">let</span>')
    expect(result.value).toContain('<span class="hljs-built_in">#date</span>')
    expect(result.value).toContain('<span class="hljs-number">2024</span>')
    expect(result.value).toContain('<span class="hljs-number">100.5e+1</span>')
    expect(result.value).toContain('<span class="hljs-keyword">each</span>')
    expect(result.value).toContain('<span class="hljs-keyword">if</span>')
    expect(result.value).toContain('<span class="hljs-keyword">then</span>')
    expect(result.value).toContain('<span class="hljs-keyword">try</span>')
    expect(result.value).toContain('<span class="hljs-keyword">otherwise</span>')
    expect(result.value).toContain('<span class="hljs-literal">null</span>')
    expect(result.value).toContain('<span class="hljs-keyword">in</span>')
    expect(result.value).toContain('<span class="hljs-symbol">#&quot;Net Sales&quot;</span>')
    expect(result.value).toContain('<span class="hljs-attr">[Amount]</span>')
    expect(result.value).toContain('<span class="hljs-comment">// tail note</span>')
})

test("highlights comments, escaped strings, hex numbers, and operators", () => {
    const result = highlight("m-comment-string-number-test", '/* block */ let Text = "Line #(lf) and ""quote""", Value = 0xFF ?? 1, Fn = (x) => x + 1 in Text')

    expect(result.value).toContain('<span class="hljs-comment">/* block */</span>')
    expect(result.value).toContain('<span class="hljs-string">&quot;Line #(lf) and &quot;&quot;quote&quot;&quot;&quot;</span>')
    expect(result.value).toContain('<span class="hljs-number">0xFF</span>')
    expect(result.value).toContain('<span class="hljs-operator">??</span>')
    expect(result.value).toContain('<span class="hljs-operator">=&gt;</span>')
})

test("keeps multiline long descriptions inside a single string token", () => {
    const result = highlight(
        "m-multiline-string-test",
        '[PastDocumentation.LongDescription = "返回同一文件夹下相同字段的表格合并后的表格,兼容 XLSX, XLS, CSV 三种常见的格式.\n2、当参数 SheetNameList 不填写或为 null 时,表示合并文件夹中 WorkBook 所有 WorkSheet 及 CSV 文件.\n", ex = 1]',
    )

    expect(result.value).toContain(
        '<span class="hljs-string">&quot;返回同一文件夹下相同字段的表格合并后的表格,兼容 XLSX, XLS, CSV 三种常见的格式.\n2、当参数 SheetNameList 不填写或为 null 时,表示合并文件夹中 WorkBook 所有 WorkSheet 及 CSV 文件.\n&quot;</span>',
    )
    expect(result.value).not.toContain('<span class="hljs-literal">null</span>')
    expect(result.value).toContain('<span class="hljs-attr">ex</span> <span class="hljs-operator">=</span> <span class="hljs-number">1</span>')
})

test("highlights type contexts without mislabeling ordinary identifiers", () => {
    const result = highlight("m-type-context-test", "let text = 1 in text\noptional value as nullable number\nfactory as function")

    expect(result.value).toContain('<span class="hljs-keyword">let</span>')
    expect(result.value).toContain('<span class="hljs-keyword">as</span>')
    expect(result.value).toContain('<span class="hljs-variable">optional</span> <span class="hljs-variable">value</span>')
    expect(result.value).toContain('<span class="hljs-keyword">nullable</span>')
    expect(result.value).toContain('<span class="hljs-type">number</span>')
    expect(result.value).toContain('<span class="hljs-literal">function</span>')
    expect(result.value).not.toContain('<span class="hljs-type">text</span>')
    expect(result.value).not.toContain('<span class="hljs-keyword">optional</span>')
})

test("tokenizes record literals without swallowing inner values", () => {
    const result = highlight("m-record-literal-test", '[ Name = "Alice", Age = 30, #"Order Date" = #date(2024, 12, 31) ]')

    expect(result.value).toContain('<span class="hljs-punctuation">[</span>')
    expect(result.value).toContain('<span class="hljs-attr">Name</span>')
    expect(result.value).toContain('<span class="hljs-attr">Age</span>')
    expect(result.value).toContain('<span class="hljs-attr">#&quot;Order Date&quot;</span>')
    expect(result.value).toContain('<span class="hljs-string">&quot;Alice&quot;</span>')
    expect(result.value).toContain('<span class="hljs-number">30</span>')
    expect(result.value).not.toContain('<span class="hljs-attr">[ Name = &quot;Alice&quot;, Age = 30, #&quot;Order Date&quot; = #date(2024, 12, 31) ]</span>')
})

test("keeps keywords case-sensitive", () => {
    const result = highlight("m-case-sensitivity-test", "let Value = 1 in IF(Value = 1, true, false)")

    expect(result.value).toContain('<span class="hljs-keyword">let</span>')
    expect(result.value).toContain('<span class="hljs-keyword">in</span>')
    expect(result.value).toContain("IF")
    expect(result.value).not.toContain('<span class="hljs-keyword">IF</span>')
    expect(result.value).toContain('<span class="hljs-keyword">true</span>')
    expect(result.value).toContain('<span class="hljs-keyword">false</span>')
})
