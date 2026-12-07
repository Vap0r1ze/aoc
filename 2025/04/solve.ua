Parse            ← =@@ ⊜∘ ⊸≠@\n
IsWindowLiftable ← ×⊃(⊡1_1)(<5/+/+)
Liftable         ← ↘¯⟜↘1_1 ⬚0⧈IsWindowLiftable 3_3
Format           ← ≡≡(⊡:".@")

Input ← &fras "input.txt"
Part₁ ← (
  Parse Input
  /+/+ Liftable
)
Part₂ ← (
  Parse Input
  ⊸⍥(-⊸Liftable)∞
  -∩(/+/+)
)

Part₁
Part₂
