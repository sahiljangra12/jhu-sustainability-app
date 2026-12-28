# Green Jays waste pilot: repeat the main analysis in R (base R plus jsonlite). Run: Rscript analysis.R
library(jsonlite)
a <- read.csv("audits.csv", stringsAsFactors = FALSE, na.strings = c("", "NA")); s <- read.csv("stations.csv", stringsAsFactors = FALSE); plan <- fromJSON("protocol.json")$plan
ok <- if (all(s$status == "Simulated")) "Simulated" else c("Verified", "Active")
u <- a[a$kind == "main" & a$status == "approved" & is.na(a$missing_reason) & !is.na(a$net_kg) & a$net_kg > 0 & a$station %in% s$id[s$status %in% ok], ]
u$y <- pmin(100, 100 * u$wrong_kg / u$net_kg)
b <- plan$base; i <- plan$interv; f <- plan$follow
avg <- function(from, to) { x <- u[u$week >= from & u$week <= to, ]; m <- tapply(x$y, x$station, mean); as.numeric(m[s$id]) }
s$z <- as.integer(s$message_group); s$base <- avg(1, b); s$interv <- avg(b + 1, b + i); s$follow <- avg(b + i + 1, b + i + f)
infer <- function(v, alpha = 0.05) {
  halls <- split(seq_len(nrow(s)), s$building)
  opts <- lapply(halls, function(ix) { cm <- combn(length(ix), sum(s$z[ix])); t(apply(cm, 2, function(p) { T <- ix[p]; C <- setdiff(ix, T); T <- T[!is.na(v[T])]; C <- C[!is.na(v[C])]; if (length(T) && length(C)) c(mean(v[T]) - mean(v[C]), mean(s$z[T]) - mean(s$z[C]), 1) else c(0, 0, 0) })) })
  act <- sapply(halls, function(ix) { T <- ix[s$z[ix] == 1 & !is.na(v[ix])]; C <- ix[s$z[ix] == 0 & !is.na(v[ix])]; if (length(T) && length(C)) mean(v[T]) - mean(v[C]) else NA })
  est <- mean(act, na.rm = TRUE); g <- expand.grid(lapply(opts, function(o) seq_len(nrow(o)))); S <- Reduce(`+`, Map(function(o, k) o[k, ], opts, g)); S <- S[S[, 3] > 0, ]; D <- S[, 1] / S[, 3]; E <- S[, 2] / S[, 3]
  tol <- 1e-9 * max(1, abs(est)); p <- mean(abs(D) >= abs(est) - tol); q <- D - est * E; sg <- ifelse(abs(q) <= tol, 0, sign(q))
  reach <- function(side) { den <- 1 + side * sg * E; r <- ifelse(den < 1e-12, Inf, abs(q) / den); ifelse(sg == 0, ifelse(abs(E) > 1 - 1e-12, Inf, 0), r) }
  k <- floor(alpha * length(D) + 1e-9) + 1; c(est = est, p = p, lo = est - sort(reach(-1), decreasing = TRUE)[k], hi = est + sort(reach(1), decreasing = TRUE)[k])
}
main <- infer(s$interv - s$base); persist <- infer(s$follow - s$base); print(main); print(persist)
print(coef(summary(lm(I(interv - base) ~ z + factor(building), data = s)))["z", ])
want <- fromJSON("results.json"); same <- function(x, y) isTRUE(all.equal(unname(x), y, tolerance = 1e-6))
good <- same(main["est"], want$main$est) && same(main["p"], want$main$p) && (is.null(want$main$lo) || (same(main["lo"], want$main$lo) && same(main["hi"], want$main$hi))) && (is.null(want$persist$est) || same(persist["est"], want$persist$est))
cat(if (good) "Every checked number matches the app.\n" else "DIFFERENCES from results.json\n"); if (!good) quit(status = 1)
