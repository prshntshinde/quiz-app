# Design guidelines

Apply these to every UI change.

## 1. Corner Radius and Shapes

1. Use different corner radii for components of different sizes.
2. Adjust inner corner radii based on the outer corner radius and spacing.
3. Don't make all buttons and tags pill-shaped.
4. Keep the corner radius consistent for components of the same type.

## 2. Spacing and White Space

5. Prioritize these pixel spacings: 4, 8, 12, 16, 24, 32, 48.
6. Spacing within a group should be smaller than spacing between groups.
7. Text must not sit flush against card edges.
8. Avoid large areas of pointless white space.

## 3. Alignment and Layout

9. Strictly align headings, body text, icons, and buttons.
10. Standardize icon size, stroke weight, and text spacing.
11. Use indentation to distinguish menu levels.
12. Don't make all content into cards of the same size.

## 4. Typography and Information Hierarchy

13. Every section needs a clear visual focal point.
14. Avoid bolding all text at once.
15. Secondary text should be de-emphasized but still clearly readable.
16. Highlight key numbers and align numbers consistently.

## 5. Color and Decoration

17. Don't default to blue-purple gradients and glow effects.
18. Don't give every icon a colored background.
19. Reduce nested cards and redundant borders.
20. Keep shadows soft and natural; avoid heavy shadows.
21. Don't rely on color alone to distinguish different states.

## 6. Product Identity

22. Avoid cookie-cutter homepage design templates.
23. Choose a design style based on the product's purpose.
24. Use real content; don't make up data and features.
25. Keep the brand, typography, and interaction style consistent.

## Visual check before delivery

Don't just check the code and say it's done. Before delivery, you must:

- Run `npm run screenshots`. It opens every page in a real browser at computer, tablet, and phone sizes, in light and dark, and saves the images in `screenshots/`. Add any new page or state to `e2e/screenshots.ts`.
- Look at the images. The script itself only catches sideways scrolling and page errors.
- Check each item: corner radius, spacing, alignment, visual focal points, decoration, information density, color, multi-screen adaptation, and product identity.
- Fix any issues you find, then take new screenshots and check again.
