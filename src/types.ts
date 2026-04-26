/**
 * FilePath    : highlightjs-m\src\types.ts
 * Author      : jiaopengzi
 * Blog        : https://jiaopengzi.com
 * Copyright   : Copyright (c) 2026 by jiaopengzi, All Rights Reserved.
 * Description : 定义 Power Query M 语言模式对象、语言定义对象以及 highlight.js 运行时 API 子集的 TypeScript 类型.
 */

/**
 * 描述 highlight.js 模式对象的最小结构, 供 Power Query M 语法规则复用.
 */
export type MMode = {
    scope?: string | Record<number, string>
    begin?: RegExp | string | Array<RegExp | string>
    end?: RegExp | string | Array<RegExp | string>
    match?: RegExp | string | Array<RegExp | string>
    variants?: MMode[]
    contains?: Array<MMode | "self">
    relevance?: number
}

/**
 * 描述 Power Query M 语言工厂返回的完整语言定义对象.
 */
export type MLanguage = MMode & {
    name: string
    case_insensitive?: boolean
    contains: MMode[]
}

/**
 * 描述当前 Power Query M 语法实现依赖的 highlight.js 运行时 API 子集.
 */
export type MHighlightApi = {
    regex: {
        concat: (...args: Array<RegExp | string>) => string
        either: (...args: Array<RegExp | string>) => string
    }
    COMMENT: (begin: string | RegExp, end: string | RegExp, modeOpts?: MMode | object) => MMode
    C_BLOCK_COMMENT_MODE: MMode
}
