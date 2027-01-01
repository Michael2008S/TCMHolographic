# 比较丑时和寅时

As a 观络学员, I want to compare two branches and cover the channel, so that I can separate matching names from matching times.

## Acceptance criteria

1. **read-chou** 从丑时进入，能选寅。丑列显示"太阴、少阴、厥阴"、"足厥阴肝经"与"临"。
2. **pin-chou** 固定丑时再选寅，原时钟仍是"02:00"。寅列显示"少阴、厥阴、少阳"、"手太阴肺经"、"泰"，比较为"共同 少阴、厥阴 · 加入 少阳 · 退出 太阴"。
3. **hide-route** 遮住配经，显示"已遮住"，换到未时仍隐藏，太阳与遯仍在。
4. **reveal-route** 再次显示配经可见"手太阳小肠经"。取消固定后参照为空，当前仍为未。
5. **return-unchanged** 返回原处见到"时序藏象"与"02:00"，再次打开回到丑时且没有参照。
