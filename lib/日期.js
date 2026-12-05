// lib/日期.js —— 本地日期（YYYY-MM-DD）。
//
// 为什么要有这个文件：`new Date().toISOString().slice(0, 10)` 是 **UTC 日期**，
// 东八区 00:00–08:00 会算成前一天。拿它当「今天」的标志，凌晨就会错位一次：
// 遗忘 / 折算 / 情绪脱钩 可能多跑一遍，或者该跑的没跑。
// 要 UTC 的那种（比如写进数据的绝对时间戳）继续用 toISOString()，别用这个。
export function 本地日期(d = new Date()) {
  const 两 = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + 两(d.getMonth() + 1) + '-' + 两(d.getDate())
}
