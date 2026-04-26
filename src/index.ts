/**
 * FilePath    : highlightjs-m\src\index.ts
 * Author      : jiaopengzi
 * Blog        : https://jiaopengzi.com
 * Copyright   : Copyright (c) 2026 by jiaopengzi, All Rights Reserved.
 * Description : Power Query M 语言定义, 供 highlight.js 通过 registerLanguage 注册.
 */

import type { MHighlightApi, MLanguage, MMode } from "./types.js"

const KEYWORDS = [
    "and",
    "as",
    "each",
    "else",
    "error",
    "if",
    "in",
    "is",
    "let",
    "meta",
    "not",
    "nullable",
    "or",
    "otherwise",
    "section",
    "shared",
    "then",
    "try",
    "type",
]

const LITERALS = ["null"]

const BOOLEAN_KEYWORDS = ["false", "true"]

const TYPE_NAMES = [
    "any",
    "anynonnull",
    "binary",
    "date",
    "datetime",
    "datetimezone",
    "duration",
    "list",
    "logical",
    "none",
    "number",
    "record",
    "table",
    "text",
    "time",
]

const HASH_INTRINSICS = ["#binary", "#date", "#datetime", "#datetimezone", "#duration", "#infinity", "#nan", "#sections", "#shared", "#table", "#time"]

/**
 * 创建 Power Query M 语言定义, 供 highlight.js 通过 registerLanguage 注册.
 * @param hljs highlight.js 提供的运行时 API, 用于组合正则与生成注释模式.
 * @returns 返回符合 highlight.js 语言工厂约定的 Power Query M 定义对象.
 * @throws 不主动抛出错误, 但当传入的 hljs API 不完整时, 注册或高亮过程可能失败.
 */
export default function powerQueryM(hljs: MHighlightApi): MLanguage {
    const regex = hljs.regex
    const typeContextPattern = new RegExp(`(?<=\\b(?:as|is|type|nullable)\\s)(?:${regex.either(...TYPE_NAMES)})\\b`)

    const lineCommentMode = hljs.COMMENT("//", /$/)

    const quotedIdentifierMode: MMode = {
        scope: "symbol",
        match: /#"(?:[^"\r\n]|"")*"/,
    }

    const stringMode: MMode = {
        scope: "string",
        match: /"(?:[^"#]|""|#\([^()"]+\))*"/,
    }

    const keywordMode: MMode = {
        scope: "keyword",
        begin: regex.concat(/\b/, regex.either(...KEYWORDS), /\b/),
    }

    const literalMode: MMode = {
        scope: "literal",
        begin: regex.concat(/\b/, regex.either(...LITERALS), /\b/),
    }

    const booleanKeywordMode: MMode = {
        scope: "keyword",
        begin: regex.concat(/\b/, regex.either(...BOOLEAN_KEYWORDS), /\b/),
    }

    const functionTypeMode: MMode = {
        scope: "literal",
        begin: /(?<=\b(?:as|is|type|nullable)\s)function\b/,
    }

    const typeMode: MMode = {
        scope: "type",
        begin: typeContextPattern,
    }

    const intrinsicMode: MMode = {
        scope: "built_in",
        begin: regex.either(...HASH_INTRINSICS),
    }

    const recordFieldNameMode: MMode = {
        scope: "attr",
        match: /(?<=(?:\[|,)\s*)(?:#"(?:[^"\r\n]|"")*"|[A-Za-z_][A-Za-z0-9_]*(?:\s+[A-Za-z_][A-Za-z0-9_]*)*)(?=\s*=)/,
    }

    const fieldIdentifierMode: MMode = {
        scope: "attr",
        match: /\[(?:#"(?:[^"\r\n]|"")*"|[A-Za-z_][A-Za-z0-9_]*(?:\s+[A-Za-z_][A-Za-z0-9_]*)*)\]\??/,
    }

    const numberMode: MMode = {
        scope: "number",
        begin: /\b0[xX][0-9A-Fa-f]+\b|(?:\b\d+\.\d+|\b\d+|\.\d+)(?:[eE][+-]?\d+)?\b/,
    }

    const operatorMode: MMode = {
        scope: "operator",
        begin: /=>|\?\?|\.\.|<=|>=|<>|[=+\-*/&@!?<>]/,
        relevance: 0,
    }

    const punctuationMode: MMode = {
        scope: "punctuation",
        begin: /[[\](){};,]/,
        relevance: 0,
    }

    const identifierMode: MMode = {
        scope: "variable",
        begin: /[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*/,
        relevance: 0,
    }

    return {
        name: "Power Query M",
        case_insensitive: false,
        contains: [
            hljs.C_BLOCK_COMMENT_MODE,
            lineCommentMode,
            recordFieldNameMode,
            quotedIdentifierMode,
            stringMode,
            keywordMode,
            booleanKeywordMode,
            literalMode,
            functionTypeMode,
            typeMode,
            intrinsicMode,
            fieldIdentifierMode,
            numberMode,
            operatorMode,
            punctuationMode,
            identifierMode,
        ],
    }
}
