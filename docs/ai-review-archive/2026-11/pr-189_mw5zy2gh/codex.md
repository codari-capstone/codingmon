The nickname workflow introduces two asynchronous-state bugs that can lose errors or display stale account information. Component tests could not be run because dependencies are not installed.

Full review comments:

- [P2] Preserve the pending nickname mutation when editing — web/src/features/mypage/AccountSettings.tsx:80-83
  If the nickname is edited while a PATCH is pending, `save.reset()` resets the observer to idle without cancelling the request. This removes the pending guard, allowing another save after restoring the checked value or entering a case-only change. Concurrent responses can then overwrite newer nickname state, and errors from the detached mutation are no longer displayed. Only reset a settled mutation, or disable editing while saving.

- [P2] Cancel outstanding user queries before updating the cache — web/src/features/mypage/AccountSettings.tsx:46-48
  When `/me` opens with stale cached user data, `useAuth()` starts a background GET while leaving the nickname form usable. If that GET returns its old snapshot after a successful PATCH, it overwrites this cache update, reverting the displayed nickname and withdrawal confirmation phrase despite the successful save. Cancel outstanding `ME_QUERY_KEY` queries before installing the updated user, as `adoptSession()` already does.