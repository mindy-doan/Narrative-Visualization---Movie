let movieData = [];
let currentScene = 1;
let selectedGenre = "Action";

// SVG dimensions
const width = 960;
const height = 560;
const margin = {
    top: 50,
    right: 30,
    bottom: 150,
    left: 100
};

// select SVG
const svg = d3.select("#chart");

// loads CSV
d3.csv("movie_metadata.csv").then(function(data){
    // converts numbers
    data.forEach(function(d){
        d.gross = +d.gross;
        d.budget = +d.budget;
    });

    // removes missing revenue
    movieData = data.filter(d => !isNaN(d.gross) && d.gross > 0 && d.genres);

    renderScene();
});

// displays scene
function renderScene() {
    // updates scene number
    d3.select("#scene-indicator")
        .text(`Scene ${currentScene} of 3`);

    // enables or disables buttons
    d3.select("#back-button")
        .property("disabled", currentScene === 1);

    d3.select("#next-button")
        .property("disabled", currentScene === 3);

    // draws correct scene
    if (currentScene === 1) {
        drawScene1();
    }
    else if (currentScene === 2) {
        drawScene2();
    }
    else {
        drawScene3();
    }
}

// scene 1
function drawScene1(){
    svg.selectAll("*").remove();

// update scene description
    d3.select("#scene-description")
        .text("Shows how movie revenue changes between genres and which movies contribute the most");

    // computes average revenue
    const grouped = d3.rollup(
        movieData,
        v => d3.mean(v, d => d.gross),
        d => d.genres.split("|")[0]
    );

    const genreData =
        Array.from(grouped, ([genre, gross]) => ({genre, gross}))
        .sort((a, b) => d3
        .descending(a.gross, b.gross));

    // scales
    const x = d3.scaleBand()
        .domain(genreData.map(d => d.genre))
        .range([margin.left, width-margin.right])
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([0, d3.max(genreData, d => d.gross)])
        .nice()
        .range([height-margin.bottom, margin.top]);

    // bars
    svg.selectAll("rect")
        .data(genreData)
        .enter()
        .append("rect")
        .attr("x", d => x(d.genre))
        .attr("y", d => y(d.gross))
        .attr("width", x.bandwidth())
        .attr("height", d => height-margin.bottom-y(d.gross))
        .attr("fill", (d, i) => i === 0 ? "#E45756" : "#4C78A8");   // highest revenue genre is red
    
    // x axis
    svg.append("g")
        .attr("transform", `translate(0, ${height-margin.bottom})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end");

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 85)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Movie Genres");

    // y axis
    svg.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).tickFormat(d3.format("$.2s")));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -(height - margin.bottom + margin.top) / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Box Office Revenue");

    // chart title
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "22px")
        .style("font-weight", "bold")
        .text("Average Box Office Revenue by Genre");

    // annotation for highest revenue genre
    svg.append("text")
        .attr("x", 160)
        .attr("y", 95)
        .style("font-size", "15px")
        .style("fill", "#E45756")
        .style("font-weight", "bold")
        .text("Family movies have the highest average gross revenue.");
}

// scene 2
function drawScene2() {
    // clear previous scene
    svg.selectAll("*").remove();
    d3.select("#controls").html("");

    // update scene description
    d3.select("#scene-description")
        .text("Shows if movies with larger budgets also earn more at the box office");

    // upper limits
    const scatterData = movieData.filter(function(d) {
        return d.budget > 0 &&
               d.gross > 0 &&
               d.budget <= 300000000 &&
               d.gross <= 800000000;
    });

    // x scale
    const x = d3.scaleLinear()
        .domain([0, d3.max(scatterData, d => d.budget)])
        .nice()
        .range([margin.left, width - margin.right]);

    // y scale
    const y = d3.scaleLinear()
        .domain([0, d3.max(scatterData, d => d.gross)])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // draws movie circles
    svg.selectAll("circle")
        .data(scatterData)
        .enter()
        .append("circle")
        .attr("cx", d => x(d.budget))
        .attr("cy", d => y(d.gross))
        .attr("r", 4)
        .attr("fill", "#4C78A8")
        .attr("opacity", 0.5);

    // x axis
    svg.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(6).tickFormat(d3.format("$.2s")));

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 85)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Movie Budget");

    // y axis
    svg.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("$.2s")));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -(height - margin.bottom + margin.top) / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Gross Revenue");

    // chart title
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "22px")
        .style("font-weight", "bold")
        .text("Movie Budget Compared with Gross Revenue");

    // annotations
    svg.append("rect")
        .attr("x", 300)
        .attr("y", 488)
        .attr("width", 350)
        .attr("height", 50)
        .attr("rx", 6)
        .attr("fill", "white")
        .attr("stroke", "#555555");

    svg.append("text")
        .attr("x", 310)
        .attr("y", 508)
        .style("font-size", "14px")
        .style("fill", "#E45756")
        .style("font-weight", "bold")
        .text("Higher budgets do not guarantee higher revenue.");

    svg.append("text")
        .attr("x", 310)
        .attr("y", 525)
        .style("font-size", "14px")
        .style("fill", "#E45756")
        .text("Movies with similar budgets can have different results.");
}

// scene 3
function drawScene3() {
    // clears previous scene
    svg.selectAll("*").remove();
    d3.select("#controls").html("");

    // updates scene description
    d3.select("#scene-description")
        .text("Select a genre to see the highest grossing movies that contribute to its success");

    // creates dropdown
    d3.select("#controls")
        .append("label")
        .text("Choose a Genre: ");

    const dropdown = d3.select("#controls")
        .append("select")
        .attr("id", "genreSelect");

    // gets list of genres
    const genres = [...new Set(
        movieData
        .map(d => d.genres
        .split("|")[0]))]
        .sort();

    // adds genres to dropdowns
    dropdown.selectAll("option")
        .data(genres)
        .enter()
        .append("option")
        .attr("value", d => d)
        .text(d => d);

    // selects genre
    dropdown.property("value", selectedGenre);
        drawTopMovies(selectedGenre);

    // changes genres
    dropdown.on("change", function() {
        selectedGenre = this.value;
        drawTopMovies(selectedGenre);
    });

}

// horizontal bar chart for selected genre
function drawTopMovies(genre) {
    // clears previous chart
    svg.selectAll("*").remove();

    // scene 3 margin changes to fit movie titles
    const scene3Margin = {
        top: 50,
        right: 30,
        bottom: 150,
        left: 240
    };

    // shows top 10 from selected genre
    const filtered = movieData
        .filter(d => d.genres.includes(genre) && d.gross > 0)
        .sort((a, b) => d3.descending(a.gross, b.gross))
        .slice(0, 10);

    // creates a unique label for every bar
    filtered.forEach(function(d, i) {
    d.chartLabel = d.movie_title.trim() + "___" + i;
    });

    // x scale
    const x = d3.scaleLinear()
        .domain([0, d3.max(filtered, d => d.gross)])
        .range([scene3Margin.left, width - scene3Margin.right]);

    // y scale
    const y = d3.scaleBand()
        .domain(filtered.map(d => d.chartLabel))
        .range([scene3Margin.top, height - scene3Margin.bottom])
        .padding(0.2);

    // horizontal bars
    svg.selectAll("rect")
        .data(filtered)
        .enter()
        .append("rect")
        .attr("x", scene3Margin.left)
        .attr("y", d => y(d.chartLabel))        
        .attr("width", d => x(d.gross)-scene3Margin.left)
        .attr("height", y.bandwidth())
        .attr("fill", (d, i) => i === 0 ? "#E45756" : "#4C78A8");
    
    // x axis
    svg.append("g")
        .attr("transform", `translate(0, ${height-scene3Margin.bottom})`)
        .call(d3.axisBottom(x).tickFormat(d3.format("$.2s")));

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 85)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Gross Revenue");

    // y axis
    svg.append("g")
        .attr("transform", `translate(${scene3Margin.left}, 0)`)
        .call(d3.axisLeft(y).tickFormat(label => label.split("___")[0]));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -(height - scene3Margin.bottom + scene3Margin.top) / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Movie Titles");

    // chart title
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "22px")
        .style("font-weight", "bold")
        .text(`Top ${filtered.length} Highest-Grossing ${genre} Movies`);

    svg.append("rect")
        .attr("x", 230)
        .attr("y", 485)
        .attr("width", 520)
        .attr("height", 40)
        .attr("rx", 6)
        .attr("fill", "white")
        .attr("stroke", "#555555");
        
    svg.append("text")
        .attr("x", 490)
        .attr("y", 510)
        .attr("text-anchor", "middle")
        .style("font-size", "15px")
        .style("fill", "#E45756")
        .style("font-weight", "bold")
        .text("The movie with the red bar is the highest grossing movie in this genre.");
}

// next button
d3.select("#next-button").on("click", function () {
    if (currentScene < 3) {
        currentScene++;
        renderScene();
    }
});

// back button
d3.select("#back-button").on("click", function () {
    if (currentScene > 1) {
        currentScene--;
        renderScene();
    }
});