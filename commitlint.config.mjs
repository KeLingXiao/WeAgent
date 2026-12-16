export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 提交类型
    'type-enum': [
      2, // 严重程度(0关闭关泽,1警告,2错误)
      'always', // 校验条件(always 必须满足条件, never 必须不满足规则)
      ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'chore'], // 规则值
    ],
    // 提交类型必须小写
    'type-case': [2, 'always', 'lower-case'],
    // 提交类型不能为空
    'type-empty': [2, 'never'],
    // 提交描述不能为空
    'subject-empty': [2, 'never'],
    // 提交标题最长 100 个字符
    'header-max-length': [2, 'always', 100],
    // 提交描述不能以英文句号结尾
    'subject-full-stop': [2, 'never', '.'],
  },
};

/*
提交格式如下:
<type>[可选的 scope][可选的 !]: <description>

[可选的 body]

[可选的 footer]
*/
