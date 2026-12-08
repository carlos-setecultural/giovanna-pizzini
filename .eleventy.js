module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");

  // O robots.txt mora em content/ mas precisa sair na raiz do site.
  eleventyConfig.addPassthroughCopy({ "content/robots.txt": "robots.txt" });

  eleventyConfig.addFilter("navFor", function (nav, lang) {
    return nav[lang] || [];
  });

  return {
    dir: {
      input: "content",
      includes: "../_includes",
      data: "../_data",
      output: "_site",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
